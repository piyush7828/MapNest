import React, { useEffect, useMemo, useState } from "react";
import { HiLocationMarker } from "react-icons/hi";
import { useNavigate, useSearchParams } from "react-router-dom";

const SearchBar = ({ filter, setFilter }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [localValue, setLocalValue] = useState(filter || "");

  useEffect(() => {
    setLocalValue(filter || "");
  }, [filter]);

  const debouncedUpdate = useMemo(() => {
    let timeoutId;
    return (value) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setFilter?.(value);
        const params = new URLSearchParams(searchParams);
        if (value) params.set("q", value);
        else params.delete("q");
        navigate({ pathname: "/properties", search: params.toString() }, { replace: true });
      }, 250);
    };
  }, [navigate, searchParams, setFilter]);

  return (
    <div className="flexCenter search-bar">
      <HiLocationMarker color="var(--blue)" size={25} />
      <input
        placeholder="Search by title/city/country..."
        type="text"
        value={localValue}
        onChange={(e) => {
          const value = e.target.value;
          setLocalValue(value);
          debouncedUpdate(value);
        }}
      />
      <button className="button" onClick={() => debouncedUpdate(localValue)}>Search</button>
    </div>
  );
};

export default SearchBar;
