import AutoSlideItem from "./AutoSlideItem";

// Seconds each announcement takes to pass by. Lower = faster.
const SECONDS_PER_ITEM = 5;
const MIN_DURATION = 15;

export default function AutoSlideLogo({ data }) {
  const items = data?.posts?.list || [];
  if (!items.length) return null;

  // The track holds the list twice and moves by half its width, so the
  // second copy lands exactly where the first began: a seamless loop.
  const duration = Math.max(MIN_DURATION, items.length * SECONDS_PER_ITEM);

  return (
    <section className="bg-brand py-6 overflow-hidden">
      <div
        className="announcement-marquee flex w-max"
        style={{ "--marquee-duration": `${duration}s` }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 gap-10 pr-10" aria-hidden={copy === 1}>
            {items.map((item, index) => (
              <AutoSlideItem key={`${copy}-${index}`} item={item} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
