import * as React from "react";
import { mockContent } from "../../mock/mockContent";

export default function SearchBar({ onSelect }: any) {

  const [query, setQuery] = React.useState("");

  const results = mockContent.filter(item =>
    item.cr87b_title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <input
        type="text"
        placeholder="Search documents..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {query && (
        <div>
          {results.map(item => (
            <div
              key={item.cr87b_contentitemid}
              onClick={() => onSelect(item)}
              style={{ cursor: "pointer", padding: "5px" }}
            >
              {item.cr87b_title}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}