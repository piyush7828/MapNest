import "./Hero.css";
import SearchBar from "../SearchBar/SearchBar";

const Hero = () => {
  return (
    <section className="hero-wrapper">
      <div className="paddings innerWidth flexCenter hero-container">
        {/* left side */}
        <div className="flexColStart hero-left">
          <div className="hero-title">
            <h1>
              Discover <br />
              Most Suitable
              <br /> Property
            </h1>
          </div>
          <div className="flexColStart secondaryText flexhero-des">
            <span>Find properties that suit you</span>
          </div>

          <SearchBar/>
        </div>

        {/* right side */}
        <div className="flexCenter hero-right">
          <div className="image-container">
            <img src="./hero-image.png" alt="houses" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
