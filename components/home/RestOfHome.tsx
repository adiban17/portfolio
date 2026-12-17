import { Button } from "@/components/Button";
import { experience } from "@/content/experience";
import { home } from "@/content/home";

// These two headings wrap normally rather than balanced, as in the design pictures.
const heading = "m-0 text-home-sub [text-wrap:wrap]";

/** The two columns under the mosaic: the Marsh internship, and what I'm doing now. */
export function RestOfHome() {
  const months = experience.months.count;
  return (
    <section className="flex flex-wrap gap-x-home-rest-gap gap-y-18 px-page py-home-rest">
      <div className="min-w-0 flex-[1_1_400px]">
        <h2 className={heading}>{home.experience.heading}</h2>
        {/* One slate block per month. The sentence below says what they are. */}
        <div className="mt-8 mb-6 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: months }, (_, i) => (
            <div key={i} className="min-w-0 flex-1">
              <div className="h-month bg-slate" />
              <div className="mt-2 text-small text-muted">
                {i === 0 ? home.experience.firstMonth : i === months - 1 ? home.experience.lastMonth : " "}
              </div>
            </div>
          ))}
        </div>
        <p className="m-0 max-w-home-text text-muted">{home.experience.text}</p>
        <p className="m-0 mt-3 mb-5.5 max-w-home-text">{home.experience.result}</p>
        <Button href={home.experience.link.href} variant="outline">
          {home.experience.link.label}
        </Button>
      </div>
      <div className="min-w-0 flex-[1_1_400px]">
        <h2 className={heading}>{home.now.heading}</h2>
        <p className="m-0 mt-6 mb-5.5 max-w-home-text text-muted">{home.now.text}</p>
        <Button href={home.now.link.href} variant="outline">
          {home.now.link.label}
        </Button>
      </div>
    </section>
  );
}
