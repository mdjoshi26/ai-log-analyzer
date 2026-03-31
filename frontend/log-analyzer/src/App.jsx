import React from "react";
import Upload from "./components/Upload";
import Chat from "./components/Chat";

function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>AI Log Analyzer</h1>
      <Upload />
      <Chat />
    </div>
  );
}

export default App;