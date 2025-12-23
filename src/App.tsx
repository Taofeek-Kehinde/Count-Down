import CountdownTimer from './components/CountdownTimer';
import './App.css';

function App() {
  return (
    <div className="App">
      <CountdownTimer />
      <div className="instructions">
        <p>✨ Features: Start/Pause • Reset • Custom Time • Progress Ring • Responsive Design • Animations</p>
      </div>
    </div>
  );
}

export default App;