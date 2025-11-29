import React, { useEffect, useState } from "react";
import { apiFetch } from "./utils/api";

export default function TestApi() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch("/events")
      .then(res => setData(res))
      .catch(err => setError(err));
  }, []);

  if (error) return <div>Error: {JSON.stringify(error)}</div>;
  if (!data) return <div>Loading...</div>;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
