
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const originalExperiences = [
  {
    title: "Discover beautiful coastal escapes",
    location: "Goa, India",
    price: "₹3,500",
    rating: "5.0",
    image:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700",
  },
  {
    title: "Explore amazing architecture",
    location: "Jaipur, India",
    price: "₹2,500",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=700",
  },
  {
    title: "Enjoy a mountain adventure",
    location: "Manali, India",
    price: "₹4,200",
    rating: "5.0",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700",
  },
  {
    title: "Experience local food culture",
    location: "Delhi, India",
    price: "₹1,800",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
  },
  {
    title: "Relax beside the ocean",
    location: "Kerala, India",
    price: "₹3,000",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700",
  },
  {
    title: "Discover local traditions",
    location: "Udaipur, India",
    price: "₹2,200",
    rating: "5.0",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=700",
  },
];

function ExperienceCard({ item }) {
  const [liked, setLiked] = useState(false);

  return (
    <article className="experience-card">
      <div className="experience-image-wrapper">
        <img src={item.image} alt={item.title} loading="lazy" />

        <span className="experience-badge">✦ Original</span>

        <button
          className={`favorite-button ${liked ? "liked" : ""}`}
          onClick={() => setLiked(!liked)}
          aria-label="Add to favourites"
        >
          {liked ? "♥" : "♡"}
        </button>
      </div>

      <h3>{item.title}</h3>
      <p>{item.location}</p>
      <div className="experience-price">
        From {item.price} / guest <span>★ {item.rating}</span>
      </div>
    </article>
  );
}

function ListingCardNew({ item }) {
  const [liked, setLiked] = useState(false);

  return (
    <article className="discovery-card">
      <Link to={`/listings/${item._id}`} className="discovery-card-link">
        <div className="discovery-image-wrapper">
          <img
            src={
              item.images?.[0] ||
              "https://placehold.co/700x500?text=Stay"
            }
            alt={item.title}
            loading="lazy"
          />

          <span className="trending-badge">Guest favourite</span>
        </div>
      </Link>

      <button
        className={`favorite-button listing-favorite ${
          liked ? "liked" : ""
        }`}
        onClick={() => setLiked(!liked)}
        aria-label="Add to favourites"
      >
        {liked ? "♥" : "♡"}
      </button>

      <Link to={`/listings/${item._id}`} className="discovery-card-link">
        <div className="discovery-card-details">
          <div className="listing-location">
            <strong>{item.location}</strong>
            <span>★ {item.averageRating || "New"}</span>
          </div>

          <p>{item.title}</p>

          <div className="listing-price">
            <strong>₹{item.pricePerNight}</strong> night
          </div>
        </div>
      </Link>
    </article>
  );
}

function Carousel({ title, subtitle, children }) {
  const [offset, setOffset] = useState(0);

  return (
    <section className="discovery-section">
      <div className="section-title-row">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>

        <div className="carousel-controls">
          <button
            onClick={() => setOffset(Math.max(0, offset - 1))}
            aria-label="Previous"
            disabled={offset === 0}
          >
            ‹
          </button>

          <button
            onClick={() => setOffset(Math.min(3, offset + 1))}
            aria-label="Next"
          >
            ›
          </button>
        </div>
      </div>

      <div className="carousel-viewport">
        <div
          className="carousel-track"
          style={{ "--carousel-offset": offset }}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

export default function Home({ searchQuery }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchListings = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};
        if (searchQuery) params.location = searchQuery;

        const { data } = await api.get("/listings", { params });

        if (active) {
          setListings(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load listings. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListings();

    return () => {
      active = false;
    };
  }, [searchQuery]);

  const popularListings = listings.slice(0, 10);

  return (
    <main className="discovery-home">
      <div className="discovery-container">

        <Carousel
          title="Airbnb Originals"
          subtitle="Hosted by the world's most interesting people"
        >
          {originalExperiences.map((item, index) => (
            <ExperienceCard key={index} item={item} />
          ))}
        </Carousel>

        <h1 className="popular-main-heading">
          Popular stays for travellers
        </h1>

        <Carousel
          title="Popular homes"
          subtitle="Explore places loved by travellers"
        >
          {loading ? (
            <p className="loading-message">Loading stays...</p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : popularListings.length > 0 ? (
            popularListings.map((item) => (
              <ListingCardNew key={item._id} item={item} />
            ))
          ) : (
            <p className="loading-message">
              No listings found. Try another destination.
            </p>
          )}
        </Carousel>

        {!loading && listings.length > 0 && (
          <section className="all-listings-section">
            <div className="section-title-row">
              <div>
                <h2>Explore all available stays</h2>
                <p>Find your next favourite destination</p>
              </div>
            </div>

            <div className="discovery-grid">
              {listings.map((item) => (
                <ListingCardNew key={item._id} item={item} />
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  );
}
