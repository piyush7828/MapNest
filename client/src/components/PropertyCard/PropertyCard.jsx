import React from "react";
import './PropertyCard.css'
import {AiFillHeart} from 'react-icons/ai'
import {truncate} from 'lodash'
import { useNavigate } from "react-router-dom";
import Heart from "../Heart/Heart";
const PropertyCard = ({card}) => {

  const navigate = useNavigate();
  return (
    <div className="flexColStart r-card"
    onClick={()=>navigate(`../properties/${card.id}`)}
    >
      <Heart id={card?.id}/>
      <img src={card.image || "/hero-image.png"} alt={card.title || "Property"} />
      <span className="secondaryText r-price">
        <span style={{ color: "orange", fontSize: "1.2rem" }}>$</span>
        <span style={{ fontSize: "1.4rem", fontWeight: "700" }}>{card.price?.toLocaleString() || "0"}</span>
      </span>
      <span className="primaryText">{truncate(card.title, {length: 20})}</span>
      <span className="secondaryText">{truncate(card.description, {length: 100})}</span>
      {(card.city || card.country) && (
        <span className="secondaryText" style={{ fontSize: "0.75rem", marginTop: "0.3rem", color: "var(--grey)" }}>
          📍 {card.city ? `${card.city}, ` : ""}{card.country}
        </span>
      )}
    </div>
  );
};

export default PropertyCard;
