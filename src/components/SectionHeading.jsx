export default function SectionHeading({ id, index, title, description, aside }) {
  return (
    <div className="border-t border-line pt-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="tabular text-sm font-semibold text-clay-dark">{index}</p>
          <h2
            id={id}
            className="mt-1 font-serif text-3xl leading-tight tracking-tight sm:text-4xl"
          >
            {title}
          </h2>
        </div>
        {aside}
      </div>
      {description ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  )
}
