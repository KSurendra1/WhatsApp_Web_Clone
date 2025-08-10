# WhatsApp Web Clone

A full-stack WhatsApp Web-like chat application built with React and Flask.


host url :https://chipper-kataifi-cb9ba7.netlify.app/

## Features

### Frontend (React + Tailwind CSS)
- WhatsApp Web-style interface
- Sidebar with conversation list
- Message bubbles with status indicators (✓, ✓✓, ✓✓ blue)
- Responsive design (mobile + desktop)
- Auto-scrolling chat window
- Real-time message status updates

### Backend (Flask + MongoDB)
- RESTful API endpoints
- MongoDB Atlas integration
- Message duplicate prevention
- Payload validation
- CORS enabled for frontend

## API Endpoints

- `POST /webhook` - Insert/update messages from webhooks
- `GET /messages` - Get all messages
- `GET /messages/<wa_id>` - Get messages for specific user
- `POST /send-message` - Send/store new message
- `GET /contacts` - Get all contacts with last messages
- `GET /health` - Health check

## Setup Instructions

### Backend Setup (Flask)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up MongoDB Atlas:**
   - Create a MongoDB Atlas account
   - Create a new cluster
   - Get your connection string

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your MongoDB URI:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/whatsapp?retryWrites=true&w=majority
   ```

5. **Run the Flask server:**
   ```bash
   python app.py
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup (React)

The frontend is already set up in this environment. It includes:
- Mock data for development
- All components and features
- Responsive design
- WhatsApp Web-style UI

### Database Schema

The application uses MongoDB with the following collection structure:

**Collection: `whatsapp.processed_messages`**
```javascript
{
  _id: ObjectId,
  meta_msg_id: String,
  wa_id: String,
  from: String,
  to: String,
  text: String,
  timestamp: String (ISO format),
  status: String ("sent" | "delivered" | "read"),
  type: String ("text" | "image" | "document"),
  direction: String ("inbound" | "outbound"),
  created_at: Date,
  updated_at: Date
}
```

### Sample Payloads

Example webhook payload for new message:
```json
{
  "meta_msg_id": "msg_12345",
  "wa_id": "1234567890",
  "from": "1234567890",
  "to": "business",
  "text": "Hello, I need help with my order",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "status": "delivered",
  "type": "text",
  "direction": "inbound"
}
```

Example status update:
```json
{
  "meta_msg_id": "msg_12345",
  "status": "read"
}
```

### Deployment Options

**Backend:**
- Render: Connect GitHub repo, set environment variables
- Heroku: Use Heroku CLI or GitHub integration
- Railway: Connect GitHub and deploy

**Frontend:**
- Vercel: Connect GitHub repo, auto-deploy
- Netlify: Connect GitHub or drag & drop build folder

**Database:**
- MongoDB Atlas (recommended - free tier available)

### Features Implemented

✅ Complete WhatsApp Web-style UI  
✅ Message status indicators  
✅ Responsive design  
✅ Auto-scrolling chat  
✅ Contact sidebar with last messages  
✅ Flask backend with all endpoints  
✅ MongoDB integration  
✅ Duplicate prevention  
✅ Payload validation  
✅ CORS enabled  
✅ Environment configuration  

### Optional Enhancements (Future)

- Real-time updates with WebSockets (Flask-SocketIO)
- File upload support
- Message search
- Contact management
- User authentication
- Message encryption