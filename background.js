chrome.runtime.onInstalled.addListener(async () => {
  console.log('Extension installed, setting side panel behavior.');
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});
