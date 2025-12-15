const SELECTOR = 'div[data-qa=task-body]';

function isTextareaVisible(taskBody) {
  const textarea = taskBody.querySelector('textarea');
  if (!textarea) return false;

  const rect = textarea.getBoundingClientRect();
  const computedStyle = window.getComputedStyle(textarea);

  return rect.height > 0 && computedStyle.display !== 'none' && computedStyle.visibility !== 'hidden';
}

function extractQuestion(taskBody) {
  const questionElement = taskBody.querySelector('div[data-qa="task-question"]');
  if (!questionElement) return '';
  return questionElement.textContent.trim();
}

function fillAnswers(answers) {
  try {
    const allTaskBodies = document.querySelectorAll(SELECTOR);
    const visibleTaskBodies = Array.from(allTaskBodies).filter(isTextareaVisible);

    if (visibleTaskBodies.length === 0) {
      console.error('⚠️ No visible textareas found to fill');
      return 0;
    }

    if (answers.length !== visibleTaskBodies.length) {
      console.error(`⚠️ Mismatch: ${answers.length} answers for ${visibleTaskBodies.length} textareas`);
    }

    let filledCount = 0;

    visibleTaskBodies.forEach((taskBody, index) => {
      if (index >= answers.length) return;

      const textarea = taskBody.querySelector('textarea');
      if (!textarea) {
        console.error(`❌ Textarea not found in task body ${index}`);
        return;
      }

      try {
        textarea.value = answers[index];
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
        filledCount++;
      } catch (fillError) {
        console.error(`❌ Failed to fill textarea ${index}:`, fillError);
      }
    });

    return filledCount;
  } catch (error) {
    console.error('💥 Unexpected error in fillAnswers:', error);
    return 0;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    if (message.type === 'checkTaskElements') {
      const allTaskBodies = document.querySelectorAll(SELECTOR);
      const visibleTextareas = Array.from(allTaskBodies).filter(isTextareaVisible);
      const questions = visibleTextareas.map(extractQuestion).filter((q) => q);
      sendResponse({ hasElements: questions.length > 0, questions });
    }

    if (message.type === 'fillAnswers') {
      if (!message.answers || !Array.isArray(message.answers)) {
        console.error('❌ Invalid answers array received');
        sendResponse({ success: false, filledCount: 0 });
        return true;
      }
      const filledCount = fillAnswers(message.answers);
      sendResponse({ success: true, filledCount });
    }
  } catch (error) {
    console.error('💥 Error in message listener:', error);
    sendResponse({ success: false, error: error.message });
  }

  return true;
});
