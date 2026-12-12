import { SearchIcon } from "@/shared/components/ui/icons";

type SearchFormProps = {
  className?: string;
  inputId: string;
};

export function SearchForm({ className = "", inputId }: SearchFormProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: role=search on form is the recommended search landmark
    <form
      action="/products"
      method="get"
      role="search"
      className={`relative w-full ${className}`}
    >
      <label htmlFor={inputId} className="sr-only">
        جستجوی محصول
      </label>
      <input
        id={inputId}
        name="q"
        type="search"
        placeholder="جستجوی محصول..."
        autoComplete="off"
        className="h-11 w-full rounded-full bg-[#f2f2f2] pe-12 ps-5 text-sm text-ink outline-none transition placeholder:text-subtle focus:bg-white focus:ring-2 focus:ring-primary/25 md:h-12"
      />
      <button
        type="submit"
        aria-label="جستجو"
        className="absolute end-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-subtle transition hover:text-primary"
      >
        <SearchIcon size={22} />
      </button>
    </form>
  );
}
