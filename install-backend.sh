#!/bin/bash

echo "🚀 Installing SynergySphere Backend Dependencies..."

cd ai-meeting-backend

echo "📦 Installing Node.js dependencies..."
npm install

echo "✅ Backend dependencies installed successfully!"
echo ""
echo "🔧 Next steps:"
echo "1. Create a .env file in ai-meeting-backend/ directory"
echo "2. Add your OpenAI API key (optional):"
echo "   OPENAI_API_KEY=your_api_key_here"
echo "3. Start the backend server:"
echo "   npm start"
echo ""
echo "🎉 Backend setup complete!"

