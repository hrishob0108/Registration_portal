import React from 'react'
import {BrowserRouter as Router, Route, Routes} from 'react-router-dom'
import RegisterPage from './pages/registerPage'

function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path='/' element={<RegisterPage/>}/>
        </Routes>
      </Router>
    </div>
  )
}

export default App
