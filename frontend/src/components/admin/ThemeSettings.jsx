import React from 'react';

const ThemeSettings = ({
  themes,
  selectedTheme,
  setSelectedTheme,
  savingTheme,
  themeMessage,
  setThemeMessage,
  handleSaveTheme,
}) => {
  return (
    <section className="admin-panel">
      <h2>Company Theme Settings</h2>

      <p>Select a theme for your company's dashboard.</p>

      <div className="admin-theme-grid">
        {Object.keys(themes).map(themeKey => (
          <button
            key={themeKey}
            type="button"
            className={`admin-theme-option ${
              selectedTheme === themeKey ? 'selected' : ''
            }`}
            onClick={() => {
              setSelectedTheme(themeKey);
              setThemeMessage('');
            }}
          >
            <span
              className="admin-theme-circle"
              style={{
                background: themes[themeKey].primary,
              }}
            />

            {themes[themeKey].name}
          </button>
        ))}
      </div>

      <button
        className="admin-primary-btn"
        onClick={handleSaveTheme}
        disabled={savingTheme}
      >
        {savingTheme ? 'Saving...' : 'Save Theme'}
      </button>

      {themeMessage && (
        <p
          className={
            themeMessage.includes('successfully')
              ? 'admin-success'
              : 'admin-error'
          }
        >
          {themeMessage}
        </p>
      )}
    </section>
  );
};

export default ThemeSettings;