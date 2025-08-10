"""
WhatsApp Web Clone - Flask Backend
Complete backend implementation for the chat application
"""

import os
from datetime import datetime
from bson import ObjectId
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from werkzeug.exceptions import BadRequest
import json
import logging
from pathlib import Path

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
CORS(app)

# Logging configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# MongoDB connection
try:
    client = MongoClient(os.getenv('MONGO_URI'))
    db = client['whatsapp']
    messages_collection = db['processed_messages']
    logger.info("Connected to MongoDB successfully")
except Exception as e:
    logger.error(f"Failed to connect to MongoDB: {e}")
    raise

# Payload validation schemas
MESSAGE_SCHEMA = {
    'required_fields': ['wa_id', 'from', 'to', 'text', 'timestamp'],
    'optional_fields': ['meta_msg_id', 'status', 'type', 'direction']
}

def validate_message_payload(data):
    """Validate incoming message payload"""
    errors = []
    
    # Check required fields
    for field in MESSAGE_SCHEMA['required_fields']:
        if field not in data or not data[field]:
            errors.append(f"Missing required field: {field}")
    
    # Validate status if provided
    if 'status' in data and data['status'] not in ['sent', 'delivered', 'read']:
        errors.append("Invalid status. Must be one of: sent, delivered, read")
    
    # Validate type if provided
    if 'type' in data and data['type'] not in ['text', 'image', 'document']:
        errors.append("Invalid type. Must be one of: text, image, document")
    
    # Validate direction if provided
    if 'direction' in data and data['direction'] not in ['inbound', 'outbound']:
        errors.append("Invalid direction. Must be one of: inbound, outbound")
    
    return errors

def load_json_payloads():
    """Load and process JSON payloads from payloads/ folder"""
    payloads = []
    payloads_dir = Path('payloads')
    
    if not payloads_dir.exists():
        logger.info("Payloads directory not found")
        return payloads
    
    for json_file in payloads_dir.glob('*.json'):
        try:
            with open(json_file, 'r') as f:
                payload = json.load(f)
                payloads.append(payload)
                logger.info(f"Loaded payload from {json_file}")
        except Exception as e:
            logger.error(f"Error loading {json_file}: {e}")
    
    return payloads

def check_message_exists(meta_msg_id, wa_id, timestamp):
    """Check if message already exists to prevent duplicates"""
    query = {
        '$or': [
            {'meta_msg_id': meta_msg_id} if meta_msg_id else {},
            {'wa_id': wa_id, 'timestamp': timestamp}
        ]
    }
    return messages_collection.find_one(query) is not None

@app.route('/webhook', methods=['POST'])
def webhook():
    """Handle incoming webhooks - insert or update messages"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Determine if this is an update or insert
        message_id = data.get('_id') or data.get('meta_msg_id')
        
        if message_id:
            # Try to find existing message
            existing_message = messages_collection.find_one({
                '$or': [
                    {'_id': ObjectId(message_id) if ObjectId.is_valid(str(message_id)) else None},
                    {'meta_msg_id': message_id}
                ]
            })
            
            if existing_message:
                # Update existing message
                update_fields = {}
                if 'status' in data:
                    update_fields['status'] = data['status']
                if 'text' in data:
                    update_fields['text'] = data['text']
                
                update_fields['updated_at'] = datetime.utcnow()
                
                messages_collection.update_one(
                    {'_id': existing_message['_id']},
                    {'$set': update_fields}
                )
                
                return jsonify({
                    'success': True,
                    'message': 'Message updated successfully',
                    'id': str(existing_message['_id'])
                })
        
        # Insert new message
        validation_errors = validate_message_payload(data)
        if validation_errors:
            return jsonify({'error': 'Validation failed', 'details': validation_errors}), 400
        
        # Check for duplicates
        if check_message_exists(
            data.get('meta_msg_id'),
            data.get('wa_id'),
            data.get('timestamp')
        ):
            return jsonify({'error': 'Message already exists'}), 409
        
        # Prepare message document
        message_doc = {
            'meta_msg_id': data.get('meta_msg_id', f"msg_{int(datetime.now().timestamp())}"),
            'wa_id': data['wa_id'],
            'from': data['from'],
            'to': data['to'],
            'text': data['text'],
            'timestamp': data['timestamp'],
            'status': data.get('status', 'sent'),
            'type': data.get('type', 'text'),
            'direction': data.get('direction', 'inbound'),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        
        result = messages_collection.insert_one(message_doc)
        
        return jsonify({
            'success': True,
            'message': 'Message inserted successfully',
            'id': str(result.inserted_id)
        }), 201
        
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/messages', methods=['GET'])
def get_all_messages():
    """Get all messages"""
    try:
        messages = list(messages_collection.find().sort('timestamp', 1))
        
        # Convert ObjectId to string
        for message in messages:
            message['_id'] = str(message['_id'])
            if 'created_at' in message:
                message['created_at'] = message['created_at'].isoformat()
            if 'updated_at' in message:
                message['updated_at'] = message['updated_at'].isoformat()
        
        return jsonify({
            'success': True,
            'data': messages,
            'count': len(messages)
        })
        
    except Exception as e:
        logger.error(f"Get all messages error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/messages/<wa_id>', methods=['GET'])
def get_messages_by_wa_id(wa_id):
    """Get messages for specific WhatsApp ID"""
    try:
        messages = list(
            messages_collection.find({'wa_id': wa_id}).sort('timestamp', 1)
        )
        
        # Convert ObjectId to string
        for message in messages:
            message['_id'] = str(message['_id'])
            if 'created_at' in message:
                message['created_at'] = message['created_at'].isoformat()
            if 'updated_at' in message:
                message['updated_at'] = message['updated_at'].isoformat()
        
        return jsonify({
            'success': True,
            'data': messages,
            'count': len(messages)
        })
        
    except Exception as e:
        logger.error(f"Get messages by wa_id error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/send-message', methods=['POST'])
def send_message():
    """Send/store new message"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate required fields for sending
        required_fields = ['wa_id', 'text']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Prepare message document
        message_doc = {
            'meta_msg_id': f"msg_{int(datetime.now().timestamp())}",
            'wa_id': data['wa_id'],
            'from': data.get('from', 'business'),
            'to': data['wa_id'],
            'text': data['text'],
            'timestamp': datetime.utcnow().isoformat(),
            'status': 'sent',
            'type': data.get('type', 'text'),
            'direction': 'outbound',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        
        result = messages_collection.insert_one(message_doc)
        message_doc['_id'] = str(result.inserted_id)
        message_doc['created_at'] = message_doc['created_at'].isoformat()
        message_doc['updated_at'] = message_doc['updated_at'].isoformat()
        
        return jsonify({
            'success': True,
            'message': 'Message sent successfully',
            'data': message_doc
        }), 201
        
    except Exception as e:
        logger.error(f"Send message error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/contacts', methods=['GET'])
def get_contacts():
    """Get all unique contacts with their last messages"""
    try:
        pipeline = [
            {
                '$group': {
                    '_id': '$wa_id',
                    'last_message': {'$last': '$$ROOT'},
                    'unread_count': {
                        '$sum': {
                            '$cond': [
                                {
                                    '$and': [
                                        {'$eq': ['$direction', 'inbound']},
                                        {'$ne': ['$status', 'read']}
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                '$sort': {'last_message.timestamp': -1}
            }
        ]
        
        contacts_data = list(messages_collection.aggregate(pipeline))
        
        contacts = []
        for contact_data in contacts_data:
            wa_id = contact_data['_id']
            last_message = contact_data['last_message']
            
            # Convert ObjectId to string
            if '_id' in last_message:
                last_message['_id'] = str(last_message['_id'])
            
            contact = {
                'wa_id': wa_id,
                'name': f"Contact {wa_id[-4:]}",  # Generate name from last 4 digits
                'profile_picture': f"https://images.pexels.com/photos/{hash(wa_id) % 1000000}/pexels-photo-{hash(wa_id) % 1000000}.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&dpr=1",
                'last_message': last_message,
                'unread_count': contact_data['unread_count']
            }
            contacts.append(contact)
        
        return jsonify({
            'success': True,
            'data': contacts
        })
        
    except Exception as e:
        logger.error(f"Get contacts error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'database': 'connected'
    })

if __name__ == '__main__':
    # Load any existing payloads on startup
    payloads = load_json_payloads()
    if payloads:
        logger.info(f"Loaded {len(payloads)} payloads from files")
    
    app.run(debug=True, host='0.0.0.0', port=5000)