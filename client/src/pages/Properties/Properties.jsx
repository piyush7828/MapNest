import React, { useEffect, useMemo, useState } from "react";
import SearchBar from "../../components/SearchBar/SearchBar";
import "./Properties.css";
import useProperties from "../../hooks/useProperties";
import { PuffLoader } from "react-spinners";
import PropertyCard from "../../components/PropertyCard/PropertyCard";
import { useSearchParams } from "react-router-dom";
const Properties = () => {
  const { data, isError, isLoading } = useProperties();
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const q = searchParams.get("q") || "";
    setFilter(q);
  }, [searchParams]);


  if (isError) {
    return (
      <div className="wrapper">
        <span>Error while fetching data</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="wrapper flexCenter" style={{ height: "60vh" }}>
        <PuffLoader
          height="80"
          width="80"
          radius={1}
          color="#4066ff"
          aria-label="puff-loading"
        />
      </div>
    );
  }
  const filteredData = data && Array.isArray(data) 
    ? data.filter(
        (property) =>
          property.title?.toLowerCase().includes(filter.toLowerCase()) ||
          property.city?.toLowerCase().includes(filter.toLowerCase()) ||
          property.country?.toLowerCase().includes(filter.toLowerCase())
      )
    : [];

  return (
    <div className="wrapper">
      <div className="flexColCenter paddings innerWidth properties-container">
        {/* Header Section */}
        <div className="flexColStart" style={{ width: "100%", marginBottom: "2rem", gap: "0.5rem" }}>
          <span className="orangeText" style={{ fontSize: "1rem", fontWeight: "600" }}>Discover</span>
          <span className="primaryText" style={{ fontSize: "2.5rem", lineHeight: "1.2" }}>Find Your Perfect Property</span>
          <span className="secondaryText" style={{ fontSize: "1rem", marginTop: "0.5rem" }}>
            Browse through our curated collection of properties
          </span>
        </div>

        <SearchBar filter={filter} setFilter={setFilter} />

        <div className="paddings flexCenter properties" style={{ minHeight: "400px" }}>
          {filteredData.length > 0 ? (
            <div className="properties-grid">
              {filteredData.map((card, i) => (
                <PropertyCard card={card} key={card.id || i} />
              ))}
            </div>
          ) : (
            <div className="flexColCenter empty-state" style={{ 
              padding: "4rem 2rem", 
              gap: "1.5rem",
              textAlign: "center",
              background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
              borderRadius: "20px",
              width: "100%",
              maxWidth: "600px"
            }}>
              <div style={{ fontSize: "4rem" }}>🏠</div>
              <span className="primaryText" style={{ fontSize: "1.8rem", fontWeight: "600" }}>
                {data && data.length === 0 ? "No Properties Yet" : "No Matches Found"}
              </span>
              <span className="secondaryText" style={{ fontSize: "1rem", lineHeight: "1.6" }}>
                {data && data.length === 0
                  ? "Start building your property listings! Click 'Add Property' to create your first listing."
                  : `No properties match "${filter}". Try a different search term.`}
              </span>
              {data && data.length === 0 && (
                <span 
                  style={{
                    marginTop: "1rem",
                    padding: "12px 24px",
                    background: "var(--blue)",
                    color: "white",
                    borderRadius: "8px",
                    textDecoration: "none",
                    fontWeight: "600",
                    transition: "all 0.2s",
                    cursor: "pointer",
                    display: "inline-block"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.05)";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(64, 102, 255, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  onClick={() => {
                    // Scroll to top and focus on header Add Property button
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    // Dispatch custom event that header can listen to
                    window.dispatchEvent(new CustomEvent('openAddPropertyModal'));
                  }}
                >
                  Add Your First Property
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Properties;
