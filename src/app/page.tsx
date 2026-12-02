
import Image from "next/image";
import { SITE_CONFIG } from "@/constants/site";
import Countdown from "@/components/countdown";
import TeamCard from "@/components/team-card";
import AmbientBackground from "@/components/ambient-background";
import MouseSpotlight from "@/components/mouse-spotlight";

export default function Home() {
  return (
    <MouseSpotlight>
      <main id="top" className="waq-home relative min-h-screen overflow-hidden">
        <AmbientBackground />

        <div className="waq-home-content relative z-10">
          {/* NAVIGATION */}
          <header className="waq-header">
            <nav className="waq-nav">
              <a href="/" className="waq-brand" aria-label="WAQOOLU home">
                <span className="waq-brand-icon">W</span>
                <span className="waq-brand-copy">
                  <strong>SAFA <i>AQSA</i></strong>
                  <small>SAFA QURAN COLLEGE</small>
                </span>
              </a>

              <div className="waq-nav-links">
                <a href="#vision">Our Vision</a>
                <a href="#teams">The Teams</a>
                <a href="/leaderboard">Leaderboard</a>
                <a href="/results">Results</a>
              </div>

              <a href="/leaderboard" className="waq-nav-button">
                Explore Fest <span>↗</span>
              </a>
            </nav>
          </header>

          {/* HERO */}
          <section className="waq-hero">
            <div className="waq-hero-grid" aria-hidden="true" />

            <div className="waq-hero-inner">
              <div className="waq-hero-copy">
                <div className="waq-kicker waq-reveal">
                  <span className="waq-kicker-dot" />
                  SAFA ARTS FEST <span>/</span> 2K27
                </div>

                <p className="waq-hero-pretitle waq-reveal delay-1">
                  A CELEBRATION OF KNOWLEDGE, ART & EXPRESSION
                </p>

                <h1 className="waq-hero-title waq-reveal delay-2">
                  {SITE_CONFIG.name}
                  <span className="waq-title-mark">.</span>
                </h1>

                <div className="waq-theme-block waq-reveal delay-3">
                  <span className="waq-theme-rule" />
                  <h2>{SITE_CONFIG.theme}</h2>
                </div>

                <p className="waq-hero-tagline waq-reveal delay-3">
                  {SITE_CONFIG.tagline}
                </p>

                <div className="waq-hero-meta waq-reveal delay-4">
                  <span className="waq-meta-symbol">✳</span>
                  <span>{SITE_CONFIG.date}</span>
                  <span className="waq-meta-divider" />
                  <span>{SITE_CONFIG.time} IST</span>
                </div>

                <div className="waq-hero-actions waq-reveal delay-4">
                  <a href="/leaderboard" className="waq-button waq-button-primary">
                    Explore Leaderboard <span>↗</span>
                  </a>
                  <a href="/results" className="waq-button waq-button-secondary">
                    View Results <span>↗</span>
                  </a>
                </div>
              </div>

              <div className="waq-hero-art waq-reveal delay-2">
                <div className="waq-art-frame">
                  <div className="waq-art-topline">
                    <span>THE OFFICIAL FESTIVAL</span>
                    <span>01 — 27</span>
                  </div>

                  <div className="waq-logo-stage">
                    <div className="waq-logo-halo" />
                    <div className="waq-logo-ring waq-logo-ring-one" />
                    <div className="waq-logo-ring waq-logo-ring-two" />

                    <Image
                      src="/safa-fest-logo.png"
                      alt="WAQOOLU SAFA Arts Fest 2K27 official logo"
                      width={1200}
                      height={785}
                      priority
                      className="waq-main-logo"
                    />
                  </div>

                  <div className="waq-art-bottomline">
                    <span>وَقُولُوا</span>
                    <span>UNDERSTAND. CREATE. EXPRESS.</span>
                  </div>
                </div>

                <div className="waq-floating-note">
                  <span className="waq-floating-note-icon">✦</span>
                  <span>
                    <small>THE CENTRAL IDEA</small>
                    <strong>Express the Truth</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* COUNTDOWN */}
            <div className="waq-countdown-wrap">
              <div className="waq-countdown-label">
                <span>THE MOMENT IS APPROACHING</span>
                <span className="waq-countdown-line" />
                <span>COUNTDOWN</span>
              </div>
              <Countdown />
            </div>

            <a href="#vision" className="waq-scroll-cue">
              <span className="waq-scroll-line" />
              DISCOVER THE VISION
            </a>

            <div className="waq-hero-index">01 <span>/</span> 03</div>
          </section>

          {/* VISION */}
          <section id="vision" className="waq-vision section-anchor">
            <div className="waq-section-shell">
              <div className="waq-vision-heading">
                <p className="waq-eyebrow">
                  <span /> THE PURPOSE BEHIND THE FEST
                </p>

                <p className="waq-section-number">01</p>

                <h2>
                  ART IS MORE
                  <br />
                  THAN <em>EXPRESSION.</em>
                </h2>

                <div className="waq-arabic-word">وَقُولُوا</div>

                <p className="waq-vision-subtitle">
                  Understanding the Times.
                  <br />
                  Expressing the Truth.
                </p>
              </div>

              <div className="waq-vision-content">
                <div className="waq-content-heading">
                  <span>THE WAQOOLU VISION</span>
                  <span>01 — 03</span>
                </div>

                <div className="waq-vision-copy">
                  <p>
                    We live in an age where truth and falsehood are increasingly
                    intertwined, making it difficult for people to distinguish
                    reality from illusion. The rapid advancement of Artificial
                    Intelligence (AI), the overwhelming influence of social media,
                    and the excessive flow of information through news and media
                    platforms often distance people from the truth. In such a
                    time, recognising the truth itself has become a great
                    challenge. It is therefore essential to understand the pulse
                    of the present age, stand firmly for the truth, and transform
                    creativity into a powerful means of communicating it.
                  </p>

                  <p>
                    This is where the significance of the SAFA Quran College Arts
                    Fest, organised by AQSA, becomes evident. The Holy Qur&apos;an
                    is Al-Furqan — the criterion that distinguishes truth from
                    falsehood. Through this arts festival, AQSA aims to empower
                    students to understand the challenges of the contemporary
                    world through the light of Qur&apos;anic truth and to
                    communicate that truth to society through art, creativity, and
                    meaningful expression.
                  </p>

                  <p>
                    &quot;WAQOOLU — Understanding the Times, Expressing the
                    Truth&quot; is not merely a call for artistic performances; it
                    is a vision to nurture a generation that understands its
                    times, recognises contemporary challenges, remains firmly
                    rooted in Qur&apos;anic values, and fearlessly expresses the
                    truth through the language of art. To move forward with the
                    changing world without losing sight of the truth, and to
                    channel creativity towards the betterment of society and the
                    propagation of truth — this is the mission of WAQOOLU.
                  </p>
                </div>

                <div className="waq-vision-signoff">
                  <span>TRUTH IS THE MESSAGE.</span>
                  <span>CREATIVITY IS THE VOICE.</span>
                </div>
              </div>
            </div>
          </section>

          {/* TEAMS */}
          <section id="teams" className="waq-teams section-anchor">
            <div className="waq-section-shell">
              <div className="waq-teams-heading">
                <div>
                  <p className="waq-eyebrow">
                    <span /> THE SPIRIT OF COMPETITION
                  </p>
                  <h2>
                    TWO TEAMS.
                    <br />
                    <em>ONE STAGE.</em>
                  </h2>
                </div>

                <p className="waq-teams-intro">
                  Two identities. Two colours.
                  <br />
                  One celebration of talent,
                  <br />
                  unity and excellence.
                </p>
              </div>

              <div className="waq-team-grid">
                <article className="waq-team-panel waq-team-panel-green">
                  <div className="waq-team-panel-top">
                    <span>TEAM 01</span>
                    <span>F / 01</span>
                  </div>
                  <div className="waq-team-accent" />
                  <TeamCard
                    name="FASAHA"
                    color="#168343"
                    glow="rgba(22,131,67,0.35)"
                    description="A team united by creativity, knowledge and determination, ready to express its spirit through the power of art."
                  />
                  <div className="waq-team-panel-bottom">
                    <span>CREATIVITY · UNITY · EXCELLENCE</span>
                    <span>01</span>
                  </div>
                </article>

                <article className="waq-team-panel waq-team-panel-blue">
                  <div className="waq-team-panel-top">
                    <span>TEAM 02</span>
                    <span>B / 02</span>
                  </div>
                  <div className="waq-team-accent" />
                  <TeamCard
                    name="BALAGHA"
                    color="#2463C7"
                    glow="rgba(36,99,199,0.35)"
                    description="A team driven by talent, unity and passion, ready to make its mark through creativity and expression."
                  />
                  <div className="waq-team-panel-bottom">
                    <span>TALENT · PASSION · EXCELLENCE</span>
                    <span>02</span>
                  </div>
                </article>
              </div>

              <div className="waq-team-footer">
                <span />
                LET THE EXPRESSION BEGIN
                <span />
              </div>
            </div>
          </section>

          {/* FINAL CALL TO ACTION */}
          <section className="waq-final">
            <div className="waq-final-orb" />
            <div className="waq-final-content">
              <p className="waq-eyebrow">
                <span /> THE STAGE IS SET
              </p>
              <p className="waq-final-arabic">وَقُولُوا</p>
              <h2>
                LET YOUR
                <br />
                <em>VOICE MATTER.</em>
              </h2>
              <p className="waq-final-description">
                Follow the journey. Celebrate the talent.
                <br />
                Witness the moments of excellence.
              </p>
              <a href="/leaderboard" className="waq-button waq-button-primary">
                Follow the Journey <span>↗</span>
              </a>
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="waq-footer">
          <div className="waq-footer-inner">
            <a href="#top" className="waq-footer-brand">
              WAQOOLU <span>2K27</span>
            </a>
            <p>{SITE_CONFIG.conductedBy}</p>
            <a href="#top" className="waq-back-top">BACK TO TOP ↑</a>
          </div>
        </footer>
      </main>
    </MouseSpotlight>
  );
}
