#!/bin/bash
# Quick deployment script to Vercel

echo "🚀 UAG Website - Vercel Deployment"
echo "=================================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git not initialized. Run:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    exit 1
fi

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

echo "📝 Configuration:"
echo "   - Server: server.js (Node.js)"
echo "   - Framework: Express"
echo "   - Database: SQLite (local) / MongoDB (production recommended)"
echo ""

echo "⚠️  Important - Set these environment variables in Vercel:"
echo "   1. JWT_SECRET = (generate a random key)"
echo "   2. NODE_ENV = production"
echo ""

echo "🌐 Starting Vercel deployment..."
echo "   You will be guided through the process"
echo ""

vercel --prod

echo ""
echo "✅ Deployment complete!"
echo "   Your app is now live at: https://your-project.vercel.app"
echo ""
echo "📖 For more info, see VERCEL_DEPLOYMENT.md"
