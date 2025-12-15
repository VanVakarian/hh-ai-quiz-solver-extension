# AI Quiz Solver for HH

![Screenshot](public/screenshot.png)

An intelligent Chrome extension that automatically fills out job application questionnaires on HeadHunter (hh.ru) using AI-powered language models via OpenRouter.

## Features

- 🤖 **AI-Powered Answers** - Leverages multiple LLM models through OpenRouter API
- 🎯 **Smart Question Detection** - Automatically detects questionnaire fields on HH pages
- 📝 **Automatic Form Filling** - Fills textarea fields with generated answers
- 🔄 **Fallback System** - Tries multiple models sequentially for reliability
- 🧩 **Robust JSON Parsing** - Multiple parsing strategies to handle various response formats
- 💾 **Settings Persistence** - Saves your API key, legend, and prompts locally
- 🎨 **Clean UI** - Simple side panel interface for configuration

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd hh-ai-quiz-solver-extension
   ```

2. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the extension directory

## Setup

1. **Get OpenRouter API Key**
   - Sign up at [OpenRouter](https://openrouter.ai/)
   - Generate an API key from your dashboard

2. **Configure the Extension**
   - Click the extension icon to open the side panel
   - Enter your OpenRouter API key
   - Add your background information (Legend)
   - Customize the style prompt (optional)

## Usage

1. Navigate to a job application page on hh.ru with questionnaire fields
2. Open the extension side panel (click the extension icon)
3. Ensure all configuration fields are filled:
   - **API Key** - Your OpenRouter API key
   - **Legend** - Background information about yourself for context
   - **Prompt** - Style instructions for answers (e.g., "Keep answers concise and professional")
4. Click "Заполнить ответы" (Fill Answers)
5. The extension will:
   - Detect all visible textarea questions
   - Generate appropriate answers using AI
   - Automatically fill them into the form fields

## Configuration

### API Key
Your OpenRouter API key for accessing LLM models.

### Legend
Background information about yourself that helps the AI tailor answers to your profile. Include relevant experience, skills, and preferences.

### Prompt
Instructions for the AI on how to style the answers. Examples:
- "Keep answers brief and to the point"
- "Write in a professional but friendly tone"
- "Focus on practical experience"

## LLM Models

The extension uses a fallback system with multiple free and paid models:

1. `qwen/qwen3-coder`
2. `deepseek/deepseek-chat-v3.1`
3. `meta-llama/llama-3.1-405b-instruct:free`
4. `moonshotai/kimi-k2:free`
5. `tngtech/deepseek-r1t2-chimera:free`

If one model fails, the extension automatically tries the next one.

## How It Works

1. **Question Detection**
   - Scans the page for `div[data-qa=task-body]` elements
   - Filters for visible textarea fields
   - Extracts question text from `div[data-qa="task-question"]`

2. **Answer Generation**
   - Sends questions + your legend + style prompt to OpenRouter
   - Uses robust JSON parsing with 5 fallback strategies
   - Validates answers match question count and format

3. **Form Filling**
   - Injects answers into corresponding textarea fields
   - Triggers input/change events for framework compatibility

## Privacy & Security

- API key and settings are stored locally using Chrome's storage API
- No data is sent to any servers except OpenRouter API
- All processing happens in your browser
- Works only on hh.ru domains

## Limitations

- Only works with textarea-based questionnaire fields
- Requires visible textarea elements (hidden fields are ignored)
- Requires valid OpenRouter API key with sufficient credits
- Answer quality depends on the selected LLM model and your configuration

## Development

### Key Components

- **Background Worker**: Manages extension lifecycle and side panel behavior
- **Content Script**: Detects questions and fills answers on the page
- **Side Panel**: User interface for configuration
- **LLM Integration**: Handles API calls, parsing, and fallback logic

## License

MIT

## Disclaimer

This extension is for educational purposes. Use responsibly and in accordance with HH's terms of service.
