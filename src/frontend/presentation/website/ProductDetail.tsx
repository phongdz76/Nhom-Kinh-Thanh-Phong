"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/frontend/presentation/shared/SiteProvider";
import {
  Breadcrumb,
  ConsultationCTA,
  EmptyState,
} from "@/frontend/presentation/shared/Shared";
import ProductCard from "@/frontend/presentation/website/ProductCard";
import Icon from "@/frontend/presentation/shared/Icon";
export default function ProductDetail({ id }: { id: string }) {
  const {
    publishedProducts: products,
    publicCategories: categories,
    publicArticles: articles,
  } = useSite();
  const [selectedImage, setSelectedImage] = useState(0);
  const product = products.find(
    (item) => item.id === id && item.status === "published",
  );
  if (!product)
    return (
      <div className="section container">
        <EmptyState
          title="Mẫu sản phẩm chưa được công bố"
          text="Mẫu này có thể đã được chuyển về bản nháp."
        >
          <Link href="/products" className="button button-primary">
            Xem các mẫu khác <Icon name="arrow" size={16} />
          </Link>
        </EmptyState>
      </div>
    );
  const gallery = product.images?.length ? product.images : [product.image];
  const image = gallery[Math.min(selectedImage, gallery.length - 1)];
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Sản phẩm", href: "/products" },
          { label: product.name },
        ]}
      />
      <section className="container detail-layout">
        <div className="detail-gallery">
          <div className="detail-main-image">
            <Image
              src={image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 760px) 100vw, 55vw"
              unoptimized={image.startsWith("data:")}
            />
          </div>
          <div className="detail-thumbnails">
            {gallery.map((src, index) => (
              <button
                key={`${src}-${index}`}
                onClick={() => setSelectedImage(index)}
                className={selectedImage === index ? "selected" : ""}
                aria-label={`Xem ảnh ${index + 1}`}
                aria-pressed={selectedImage === index}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="100px"
                  unoptimized={src.startsWith("data:")}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">
            {
              categories.find((category) => category.id === product.category)
                ?.name
            }
          </span>
          <h1>{product.name}</h1>
          <p className="detail-subtitle">{product.subtitle}</p>
          <p>{product.summary}</p>
          <dl className="specification-list">
            <div>
              <dt>Kiểu mở</dt>
              <dd>{product.opening || "Theo thiết kế"}</dd>
            </div>
            <div>
              <dt>Màu sắc gợi ý</dt>
              <dd>{product.color || "Theo yêu cầu"}</dd>
            </div>
            <div>
              <dt>Hệ nhôm & loại kính</dt>
              <dd>Tư vấn theo công trình</dd>
            </div>
            <div>
              <dt>Phụ kiện & kích thước</dt>
              <dd>Thống nhất sau khảo sát</dd>
            </div>
          </dl>
          <div className="detail-pricing">
            <span>BÁO GIÁ THEO CẤU HÌNH</span>
            <h2>Cùng tìm phương án phù hợp</h2>
            <p>
              Chi phí phụ thuộc kích thước, vật liệu, phụ kiện và điều kiện thi
              công.
            </p>
          </div>
          <Link
            href={`/quotation?product=${product.id}`}
            className="button button-primary detail-quote"
          >
            Nhận tư vấn mẫu này <Icon name="diagonal" size={18} />
          </Link>
          <div className="detail-note">
            <Icon name="ruler" size={19} />
            Cấu hình và kích thước được khảo sát, xác nhận trực tiếp trước khi
            thi công
          </div>
        </div>
      </section>
      {(() => {
        const sameCategoryProducts = products
          .filter(
            (item) =>
              item.status === "published" &&
              item.id !== id &&
              item.category === product.category,
          )
          .slice(0, 4);
        if (!sameCategoryProducts.length) return null;
        return (
          <section className="section container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CÙNG DANH MỤC</span>
                <h2>Sản phẩm tương tự</h2>
              </div>
              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="text-link"
              >
                Xem thêm cùng nhóm <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div className="product-grid">
              {sameCategoryProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        );
      })()}
      {(() => {
        const categoryName = categories
          .find((item) => item.id === product.category)
          ?.name.trim()
          .toLowerCase();
        const taggedArticles = categoryName
          ? articles
              .filter(
                (item) =>
                  item.status === "published" &&
                  item.category.trim().toLowerCase() === categoryName,
              )
              .slice(0, 3)
          : [];
        if (!taggedArticles.length) return null;
        return (
          <section className="section container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CẨM NANG LIÊN QUAN</span>
                <h2>
                  Bài viết về{" "}
                  {
                    categories.find((item) => item.id === product.category)
                      ?.name
                  }
                </h2>
              </div>
              <Link href="/news" className="text-link">
                Xem cẩm nang <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div className="journal-grid">
              {taggedArticles.map((article) => (
                <Link
                  href={`/news/${article.slug}`}
                  key={article.slug}
                  className="journal-card"
                >
                  <div className="journal-image">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      sizes="(max-width: 760px) 100vw, 33vw"
                    />
                  </div>
                  <span className="journal-meta">
                    <span>{article.category}</span>
                    <span>{article.time}</span>
                  </span>
                  <h3>{article.title}</h3>
                  <p>{article.intro}</p>
                  <span className="journal-read">
                    Đọc bài viết <Icon name="arrow" size={16} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })()}
      <ConsultationCTA />
    </>
  );
}
