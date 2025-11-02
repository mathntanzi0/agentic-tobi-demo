# Agentic-ToBi Demo

A conversational AI assistant demo inspired by Vodacom's ToBi, featuring agentic capabilities for transaction processing and customer service automation.

## 🏗️ Architecture

- **Frontend**: React + Vite + Tailwind CSS (Node.js)
- **Backend**: FastAPI + Python 3.12
- **Orchestration**: n8n workflow automation
- **Containerization**: Docker Compose

## ✨ Features

- **Interactive Chat Interface**: Conversational UI with Markdown support
- **Transaction Processing**: Wallet transfers, airtime transfers, bundle purchases
- **Beneficiary Management**: Add and manage saved recipients
- **Real-time Balance Updates**: Live balance tracking across transactions
- **Campaign-based Offers**: Dynamic product offerings (Summer, Just4You, Smart Connect)
- **Agentic Workflow**: Structured JSON responses with action validation

## 🚀 Quick Start

### Prerequisites
- Docker Desktop
- Git

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PETM
   ```

2. **Start the application**
   ```bash
   docker compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - n8n Workflows: http://localhost:5678

## 📁 Project Structure

```
PETM/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI application
│   │   ├── mock_data.py      # Sample customer data
│   │   └── __init__.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── MessageBubble.jsx  # Chat message component
│   │   ├── api.js            # API client functions
│   │   ├── App.jsx           # Main application
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── n8n/                      # Workflow automation
├── docker-compose.yml
└── README.md
```

## 🔧 API Endpoints

### Customer Management
- `GET /balance?msisdn={phone}` - Get customer balances
- `GET /beneficiaries?msisdn={phone}` - Get beneficiaries list
- `POST /beneficiaries` - Add new beneficiary

### Transactions
- `POST /wallet/transfer` - Transfer wallet funds
- `POST /airtime/transfer` - Transfer airtime
- `POST /bundles/purchase` - Purchase data bundle

### Products
- `GET /offers` - Get available data bundles

## 💡 Usage Examples

### Check Balance
```
User: "Check my balance"
ToBi: Shows current airtime, data, SMS, and wallet balances
```

### Transfer Money
```
User: "Send R50 to Siyanda"
ToBi: Confirms transfer with action buttons
```

### Buy Data Bundle
```
User: "I need data"
ToBi: Shows available bundles with purchase options
```

## 🎯 Transaction Flow

1. **User Input**: Natural language request
2. **Agent Processing**: Structured JSON response with action payload
3. **Validation**: Frontend validates required fields
4. **Confirmation**: User approves with action buttons
5. **API Call**: Backend processes transaction
6. **Update**: Real-time balance and confirmation

## 📊 Mock Data

The demo includes realistic sample data:
- 6 customer accounts with varying balances and tiers
- Beneficiary relationships between customers
- 9 data offers across 4 campaign categories
- Transaction history and linked products

## 🛠️ Development

### Local Development (without Docker)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

- `VITE_API_URL`: Backend API URL (default: http://localhost:8000)
- `VITE_N8N_URL`: n8n workflow URL (default: http://localhost:5678)

## 🔍 Testing

The application includes comprehensive validation:
- JSON schema validation for agent responses
- Required field validation for transactions
- Error handling and user feedback
- Balance persistence across sessions

## 📝 Agent JSON Schemas

The system uses structured JSON for consistent agent responses:

- `info`: Informational messages (no actions)
- `wallet_transfer`: Money transfers between customers
- `airtime_transfer`: Airtime sharing
- `bundle_purchase`: Data bundle purchases
- `add_beneficiary`: Save recipient contacts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is a demo application for educational and demonstration purposes.

## 🙋‍♀️ Support

For questions or issues, please open a GitHub issue or contact the development team.