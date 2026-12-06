import { BrowserRouter } from "react-router-dom";
import MainRoutes from "./app/routes";

export default function App() {
  return (
    <BrowserRouter>
      <MainRoutes />
    </BrowserRouter>
  );
}
