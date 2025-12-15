import { generateAnswers } from './llm-integration.js';

const apiKeyInput = document.getElementById('apiKey');
const legendInput = document.getElementById('legend');
const promptInput = document.getElementById('prompt');
const submitBtn = document.getElementById('submitBtn');

let currentQuestions = [];

const STORAGE_KEYS = {
  API_KEY: 'aiQuizSolver_apiKey',
  LEGEND: 'aiQuizSolver_legend',
  PROMPT: 'aiQuizSolver_prompt',
};

function setFormDisabled(disabled) {
  submitBtn.disabled = disabled;
}

async function loadSavedData() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.API_KEY, STORAGE_KEYS.LEGEND, STORAGE_KEYS.PROMPT]);

    if (result[STORAGE_KEYS.API_KEY]) {
      apiKeyInput.value = result[STORAGE_KEYS.API_KEY];
    }
    if (result[STORAGE_KEYS.LEGEND]) {
      legendInput.value = result[STORAGE_KEYS.LEGEND];
    }
    if (result[STORAGE_KEYS.PROMPT]) {
      promptInput.value = result[STORAGE_KEYS.PROMPT];
    }
  } catch (error) {
    console.error('💾 Failed to load saved data:', error);
  }
}

async function saveField(key, value) {
  try {
    await chrome.storage.local.set({ [key]: value });
  } catch (error) {
    console.error('💾 Failed to save field:', error);
  }
}

function updateCurrentQuestions(questions) {
  currentQuestions = questions || [];
}

async function checkCurrentTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setFormDisabled(true);
      updateCurrentQuestions([]);
      return;
    }

    const response = await chrome.tabs.sendMessage(tab.id, { type: 'checkTaskElements' });
    setFormDisabled(!response?.hasElements);
    updateCurrentQuestions(response?.questions);
  } catch (error) {
    console.error('🔍 Failed to check current tab:', error);
    setFormDisabled(true);
    updateCurrentQuestions([]);
  }
}
submitBtn.addEventListener('click', async () => {
  if (currentQuestions.length === 0) {
    alert('No questions detected on the page');
    return;
  }

  const apiKey = apiKeyInput.value.trim();
  const legend = legendInput.value.trim();
  const userPrompt = promptInput.value.trim();

  if (!apiKey) {
    alert('Please enter API Key');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Generating...';

  try {
    const result = await generateAnswers({
      apiKey,
      legend,
      userPrompt,
      questions: currentQuestions,
    });

    if (result.success) {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            type: 'fillAnswers',
            answers: result.data.answers,
          });
        } catch (fillError) {
          console.error('📝 Failed to fill answers on page:', fillError);
          alert('Generated answers but failed to fill them on the page');
        }
      } else {
        console.error('🔍 No active tab found for filling answers');
      }
    } else {
      console.error('❌ Generation failed:', result.error);
      alert(`Failed to generate answers: ${result.error}`);
    }
  } catch (error) {
    console.error('💥 Unexpected error during generation:', error);
    alert(`Error: ${error.message}`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Заполнить ответы';
    checkCurrentTab();
  }
});

apiKeyInput.addEventListener('input', (e) => {
  saveField(STORAGE_KEYS.API_KEY, e.target.value);
});

legendInput.addEventListener('input', (e) => {
  saveField(STORAGE_KEYS.LEGEND, e.target.value);
});

promptInput.addEventListener('input', (e) => {
  saveField(STORAGE_KEYS.PROMPT, e.target.value);
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  checkCurrentTab();
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    chrome.tabs.query({ active: true, currentWindow: true }).then(([activeTab]) => {
      if (activeTab?.id === tabId) {
        checkCurrentTab();
      }
    });
  }
});

loadSavedData();
checkCurrentTab();
