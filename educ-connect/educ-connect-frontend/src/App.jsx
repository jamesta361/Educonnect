import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SchoolDetails from './pages/SchoolDetails'; // Nouveau composant

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/school/:id" element={<SchoolDetails />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;