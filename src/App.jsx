import { BrowserRouter } from "react-router-dom";
import MainRoutes from "./app/routes";
import { Provider } from "react-redux";
import store from "./redux/store";

export default function App() {
  return (
    <BrowserRouter>
      <Provider store={store}>
        <MainRoutes />
      </Provider>
    </BrowserRouter>
  );
}
