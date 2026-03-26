import { useState } from "react";
import { getSignal, changeSignal } from "../api/api";

export default function useSignal() {
  const [signal, setSignal] = useState("red");

  const fetchSignal = async () => setSignal(await getSignal());
  const updateSignal = async (val) => {
    await changeSignal({ signal: val });
    setSignal(val);
  };

  return { signal, fetchSignal, updateSignal };
}