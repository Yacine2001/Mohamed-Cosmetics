import { Link } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { ProductCard } from "../components/ProductCard";
import { EmptyState } from "../components/ui";
import { Icon } from "../components/Icons";

export const FavoritesPage = () => {
  const { favorites, products, lang, categories } = useStore();
  const items = products.filter((product) => favorites.includes(product.id));

  return (
    <div className="container-mc py-8 sm:py-12">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <span className="eyebrow mb-2">
            <Icon name="heart" size={13} filled />
            {items.length} {dict["section.products_count"][lang]}
          </span>
          <h1 className="heading text-2xl text-ink sm:text-[2rem]">{dict["fav.title"][lang]}</h1>
          <p className="mt-1.5 text-sm text-ink-soft">{dict["fav.sub"][lang]}</p>
        </div>
        <Link to="/" className="btn btn-outline hidden text-xs sm:inline-flex">
          {dict["cart.continue"][lang]}
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon="heart"
          title={dict["fav.empty"][lang]}
          text={dict["fav.empty_sub"][lang]}
          action={
            <Link to="/" className="btn btn-primary">
              {dict["cart.empty_cta"][lang]}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => {
            const category = categories.find((c) => c.id === product.categoryId);
            return (
              <ProductCard
                key={product.id}
                product={product}
                categoryLabel={category ? pick(category.name, lang) : undefined}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
