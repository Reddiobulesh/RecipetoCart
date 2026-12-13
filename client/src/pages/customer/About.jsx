import { Link } from "react-router-dom";
import {
  ChefHat,
  ShoppingCart,
  Sparkles,
  Truck,
  Leaf,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Navbar from "./Navbar";

const highlights = [
  {
    icon: Sparkles,
    title: "AI-Powered Recipe Studio",
    description:
      "Tell us what ingredients are in your pantry and get personalized, step-by-step recipes tailored to your dietary goals and time.",
  },
  {
    icon: ShoppingCart,
    title: "One-Click Ingredient Matching",
    description:
      "Automatically match every ingredient in your recipe against real-time store inventory and add missing items straight to your cart.",
  },
  {
    icon: Truck,
    title: "Fresh Doorstep Delivery",
    description:
      "Hand-picked vegetables, grains, dairy, and spices packed carefully and delivered straight to your kitchen.",
  },
];

const About = () => {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <section className="about-hero animate-fade-up">
          <span className="section-tag">ABOUT RECIPETOCART</span>
          <h1>
            From Smart Recipes to <span>Fresh Groceries</span> in One Seamless
            Flow
          </h1>
          <p>
            RecipeToCart bridges meal inspiration and grocery shopping. Instead
            of switching between recipe blogs and grocery lists, generate a
            customized dish, verify ingredient stock instantly, and check out in
            seconds.
          </p>

          <div className="about-hero-actions">
            <Link to="/products" className="primary-btn btn-glow">
              Browse Store <ArrowRight size={18} />
            </Link>
            <Link to="/recipes/generate" className="secondary-btn">
              <ChefHat size={18} /> Try AI Recipe Creator
            </Link>
          </div>
        </section>

        <section className="about-grid">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <article
                className="about-card animate-fade-up"
                style={{ animationDelay: `${idx * 100}ms` }}
                key={item.title}
              >
                <div className="about-card-icon">
                  <Icon size={26} />
                </div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </article>
            );
          })}
        </section>

        <section className="about-promise animate-fade-up">
          <div>
            <span className="section-tag">WHY CUSTOMERS LOVE US</span>
            <h2>Built for Everyday Home Cooks</h2>
            <ul className="about-list">
              <li>
                <CheckCircle2 size={18} />
                <span>Real-time stock tracking across fresh produce & pantry staples</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Flexible Cash on Delivery & instant Online Payment support</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Live order status updates from placement to doorstep delivery</span>
              </li>
            </ul>
          </div>

          <div className="about-badges">
            <div className="about-badge-pill">
              <Leaf size={22} />
              <div>
                <strong>100% Fresh Picked</strong>
                <span>Daily quality checks</span>
              </div>
            </div>
            <div className="about-badge-pill">
              <ShieldCheck size={22} />
              <div>
                <strong>Secure Checkout</strong>
                <span>Free delivery over ₹500</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default About;
