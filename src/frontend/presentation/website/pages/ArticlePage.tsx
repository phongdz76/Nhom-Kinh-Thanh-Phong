import type { Article, Product } from "@/domain/models";
import Image from "next/image";
import Link from "next/link";
import {
  Breadcrumb,
  ConsultationCTA,
} from "@/frontend/presentation/shared/Shared";
import Icon from "@/frontend/presentation/shared/Icon";
import ProductCard from "@/frontend/presentation/website/ProductCard";

export default function ArticlePage({
  article,
  relatedArticles = [],
  relatedProducts = [],
  matchedCategoryId,
}: {
  article: Article;
  relatedArticles?: Article[];
  relatedProducts?: Product[];
  matchedCategoryId?: string;
}) {
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Cẩm nang", href: "/news" },
          { label: article.category },
        ]}
      />
      <article className="article-layout container">
        <header>
          <span className="eyebrow">
            <span>{article.category}</span>
            <span>{article.time}</span>
          </span>
          <h1>{article.title}</h1>
          <p className="article-intro">{article.intro}</p>
        </header>
        <div className="article-cover">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 900px"
          />
        </div>
        <div className="article-body">
          {article.sections.map((section, index) => (
            <section key={section.title}>
              <h2>
                {index + 1}. {section.title}
              </h2>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      </article>
      {relatedProducts.length > 0 && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SẢN PHẨM CÙNG NHÓM</span>
              <h2>Mẫu {article.category.toLowerCase()} liên quan</h2>
            </div>
            <Link
              href={
                matchedCategoryId
                  ? `/products?category=${encodeURIComponent(matchedCategoryId)}`
                  : "/products"
              }
              className="text-link"
            >
              Xem tất cả <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="product-grid">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      {relatedArticles.length > 0 && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CÙNG CHỦ ĐỀ</span>
              <h2>Bài viết cùng nhóm {article.category}</h2>
            </div>
            <Link href="/news" className="text-link">
              Xem tất cả bài viết <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="journal-grid">
            {relatedArticles.map((item) => (
              <Link
                href={`/news/${item.slug}`}
                key={item.slug}
                className="journal-card"
              >
                <div className="journal-image">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 760px) 100vw, 33vw"
                  />
                </div>
                <span className="journal-meta">
                  <span>{item.category}</span>
                  <span>{item.time}</span>
                </span>
                <h3>{item.title}</h3>
                <p>{item.intro}</p>
                <span className="journal-read">
                  Đọc bài viết <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <ConsultationCTA />
    </>
  );
}
