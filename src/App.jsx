import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ViewPage from './pages/ViewPage'
import EditPage from './pages/EditPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ViewPage />} />
        <Route path="/edit" element={<EditPage />} />
      </Routes>
    </BrowserRouter>
  )
}
