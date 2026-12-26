import { MapPin } from "lucide-react";
import profileImg from "../assets/home.jpeg";
import SwipeSocialStack from "../components/SwipeSocialStack";
import { socialLinks } from "../data/socialLinks";

function Contact() {
  return (
    <section
      id="contact"
      className="font-body bg-[#0B0F19] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');

        .font-display { font-family: 'Fraunces', serif; }
        .font-mono-ui { font-family: 'IBM Plex Mono', monospace; }
        .font-body { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* faint grid texture, matches the rest of the site */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(#ECEAE3 1px, transparent 1px), linear-gradient(90deg, #ECEAE3 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />

      <div className="max-w-[1000px] mx-auto relative">
        {/* HEADER */}
        <div className="mb-10 sm:mb-12">
          <p className="font-mono-ui text-xs tracking-[0.1em] uppercase text-[#6EC9B8] mb-2">
            {"> get in touch"}
          </p>
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] text-[#ECEAE3] font-normal mb-2.5 leading-tight">
            Let's Connect<span className="text-[#D4A24C]">.</span>
          </h2>
          <p className="font-body text-sm text-[#8A8F9E] mb-4">
            Different platforms. Endless possibilities.
          </p>
          <div className="w-10 h-px bg-[#232937]" />
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* LEFT — compact terminal identity & availability */}
          <div className="flex flex-col gap-5">
            {/* whoami panel */}
            <div className="border border-[#232937] bg-[#131826]">
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#232937]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E06C75]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4A24C]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#6EC9B8]/70" />
                <span className="font-mono-ui text-[11px] text-[#8A8F9E] ml-2">whoami</span>
              </div>

              <div className="p-5 flex items-center gap-4">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0">
                  <span className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2 border-[#D4A24C]" />
                  <span className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2 border-[#D4A24C]" />
                  <img
                    src={profileImg}
                    alt="Ashwini"
                    className="w-full h-full object-cover border border-[#232937]"
                  />
                </div>

                <div className="font-mono-ui text-[12.5px] leading-relaxed">
                  <p className="font-display text-[#ECEAE3] text-[1rem] mb-0.5">
                    Ashwini Tripathi
                  </p>
                  <p className="text-[#8A8F9E]">Full Stack Developer</p>
                  <p className="flex items-center gap-1.5 text-[#6EC9B8] mt-1">
                    <MapPin size={12} />
                    Lucknow, India
                  </p>
                </div>
              </div>
            </div>

            {/* connect.sh status panel */}
            <div className="border border-[#232937] bg-[#131826]">
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#232937]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E06C75]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4A24C]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#6EC9B8]/70" />
                <span className="font-mono-ui text-[11px] text-[#8A8F9E] ml-2">connect.sh</span>
              </div>

              <div className="p-5 sm:p-6">
                <p className="font-mono-ui text-[12px] text-[#8A8F9E] mb-2.5">
                  <span className="text-[#D4A24C]">$</span> ./connect.sh --status
                </p>

                <h3 className="font-display text-[#ECEAE3] text-[1.25rem] sm:text-[1.35rem] mb-2 leading-snug">
                  Ready to build something impactful?
                </h3>

                <p className="font-mono-ui text-[12px] text-[#8A8F9E] leading-relaxed">
                  Whether it's a web application, AI project, or collaboration — open to
                  working on meaningful ideas and scalable solutions.
                </p>

                <div className="font-mono-ui text-[11.5px] mt-4 pt-3.5 border-t border-dashed border-[#232937] flex flex-wrap gap-x-6 gap-y-1">
                  <p>
                    <span className="text-[#5C6272]">{">"} status</span>{" "}
                    <span className="text-[#6EC9B8]">accepting new projects</span>
                  </p>
                  <p>
                    <span className="text-[#5C6272]">{">"} response_time</span>{" "}
                    <span className="text-[#6EC9B8]">~24h</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Interactive Swipeable Social Card Stack */}
          <div className="flex flex-col items-center justify-center">
            <SwipeSocialStack items={socialLinks} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
