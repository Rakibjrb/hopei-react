import { useDispatch, useSelector } from "react-redux";
import { decremented, incremented } from "../../../redux/slices/exampleSlice";

export default function HomePage() {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.value);

  return (
    <div>
      <button onClick={() => dispatch(decremented())}>-</button>
      {state}
      <button onClick={() => dispatch(incremented())}>+</button>
    </div>
  );
}
