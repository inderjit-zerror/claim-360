import Image from "next/image";
import LineIcon from "@/components/home/shared/LineIcon";
import RevealSection from "@/components/home/shared/RevealSection";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";

/**
 * "Our team": a centred tag and heading, then one card per person: a
 * portrait, the name with a LinkedIn icon beside it, and the role. Four in a
 * row on wide screens, two on phones.
 *
 * It carries on the white panel of the section above and closes it with
 * rounded bottom corners; the footer is tucked underneath (see Footer.jsx).
 */
const Team = ({ team }) => {
  return (
    <RevealSection id="our-team" aria-labelledby="team-heading" className="relative z-10 font-sans text-navy">
      <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[3.6rem] pt-[2.6rem] lg:px-[4.1rem] lg:pb-[6.77rem] lg:pt-[4rem]">
        <div className="flex flex-col items-center text-center">
          <SectionTag>{team.tag}</SectionTag>
          <h2 id="team-heading" data-reveal="" className="mt-[0.96rem] text-balance text-[2.1rem] font-medium leading-[1.16] tracking-[-0.02em] lg:text-[3.333rem]">
            <RevealWords lines={team.lines} />
          </h2>
        </div>

        <ul className="mt-[2.2rem] grid grid-cols-2 gap-x-[0.75rem] gap-y-[2.2rem] lg:mt-[4rem] lg:grid-cols-4 lg:gap-x-[0.7rem]">
          {team.members.map((member, index) => (
            // each card comes in a moment after the one before it
            <li key={member.id} data-reveal="" className={`${reveal.reveal} group`} style={{ "--delay": `${index * 0.09}s` }}>
              <div className="relative aspect-[323/402] overflow-hidden rounded-[0.8rem] bg-[#e2d0be]">
                <Image
                  src={member.image}
                  alt={`Portrait of ${member.name}`}
                  fill
                  sizes="(min-width: 1024px) 23vw, 46vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>

              <div className="mt-[1.1rem] flex items-center justify-between gap-[0.6rem] lg:mt-[1.67rem] lg:pr-[1.63rem]">
                <h3 className="text-[1.15rem] font-medium leading-[1.3] lg:text-[1.389rem]">{member.name}</h3>
                {/* a link once the person's address is in the config; until
                    then only the icon */}
                {member.linkedin ? (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                    className="-m-[0.5rem] shrink-0 rounded-[0.4rem] p-[0.5rem] text-[#687284] outline-none transition-colors duration-300 hover:text-navy focus-visible:text-navy focus-visible:ring-2 focus-visible:ring-navy/40"
                  >
                    <LineIcon name="linkedin" className="size-[1.3rem] lg:size-[1.55rem]" />
                  </a>
                ) : (
                  <span className="shrink-0 text-[#687284]">
                    <LineIcon name="linkedin" className="size-[1.3rem] lg:size-[1.55rem]" />
                  </span>
                )}
              </div>
              <p className="mt-[0.35rem] text-[0.95rem] leading-[1.45] text-[#4a5468] lg:mt-[0.63rem] lg:text-[0.99rem]">{member.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
};

export default Team;
