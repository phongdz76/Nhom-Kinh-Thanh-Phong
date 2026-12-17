"use client";
import type { Article, Project, ContentKind } from "@/domain/models";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { postSchema, projectSchema } from "@/domain/schemas";
import type { CategoryInput } from "@/domain/models";
import Link from "next/link";
import { useSite } from "@/frontend/presentation/shared/SiteProvider";
import Icon from "@/frontend/presentation/shared/Icon";

type ContentDocument = Pick<
  Article,
  "id" | "title" | "category" | "image" | "status"
> &
  Partial<
    Pick<Article, "slug" | "intro" | "time" | "sections"> &
      Pick<Project, "type" | "description" | "products">
  >;
type EditorState = { kind: ContentKind; document: ContentDocument | null };

const POST_CATEGORY_PRESETS = ["Kinh nghiệm", "Báo giá", "Bảo dưỡng"];

const PROJECT_TYPE_PRESETS = [
  "Nhà phố",
  "Văn phòng & Showroom",
  "Công trình doanh nghiệp",
  "Nội thất",
  "Biệt thự",
];

const ARTICLE_OUTLINE_TEMPLATE = [
  {
    title: "1. Nhu cầu và đặc điểm không gian",
    text: "",
  },
  {
    title: "2. Giải pháp nhôm kính phù hợp",
    text: "",
  },
  {
    title: "3. Lưu ý khi khảo sát và thi công",
    text: "",
  },
];

function toVietnameseSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function countWords(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function estimateReadingTime(
  intro: string,
  sections: { title: string; text: string }[],
) {
  const totalWords =
    countWords(intro) +
    sections.reduce(
      (sum, section) =>
        sum + countWords(section.title) + countWords(section.text),
      0,
    );
  const minutes = Math.max(1, Math.ceil(totalWords / 200));
  return { totalWords, label: `${minutes} phút đọc` };
}

function Editor({
  kind,
  document,
  onClose,
}: EditorState & { onClose: () => void }) {
  const {
    saveContent,
    uploadImage,
    products,
    publicCategories,
    articles,
    projects,
    media,
  } = useSite();
  const productCategories = useMemo(
    () => publicCategories.filter((item) => item.id !== "all"),
    [publicCategories],
  );
  const ref = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const post = kind === "posts";
  const isEditing = Boolean(document);

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  const [title, setTitle] = useState(document?.title || "");
  const [slug, setSlug] = useState(document?.slug || document?.id || "");
  const [slugEdited, setSlugEdited] = useState(isEditing);
  const [status, setStatus] = useState<"draft" | "published">(
    document?.status || "draft",
  );
  const [category, setCategory] = useState(
    document?.category ||
      (post ? productCategories[0]?.name || "Cửa nhôm kính" : "house"),
  );
  const [projectType, setProjectType] = useState(document?.type || "Nhà phố");
  const [summary, setSummary] = useState(
    document?.intro || document?.description || "",
  );
  const [image, setImage] = useState(
    document?.image ||
      products[0]?.image ||
      "/images/real/cua-di-nhom-xingfa-4-canh.webp",
  );
  const [sections, setSections] = useState(
    document?.sections?.length
      ? document.sections.map((item) => ({ ...item }))
      : [{ title: "", text: "" }],
  );
  const [selectedProducts, setSelectedProducts] = useState<string[]>(
    document?.products ? [...document.products] : [],
  );
  const [customTime, setCustomTime] = useState(document?.time || "");
  const [timeEdited, setTimeEdited] = useState(Boolean(document?.time));

  const reading = useMemo(
    () => estimateReadingTime(summary, sections),
    [summary, sections],
  );
  const effectiveTime = timeEdited ? customTime : reading.label;

  const postCategorySuggestions = useMemo(() => {
    const productTags = productCategories.map((item) => item.name);
    const existing = articles
      .map((item) => item.category.trim())
      .filter(Boolean);
    return Array.from(
      new Set([...productTags, ...POST_CATEGORY_PRESETS, ...existing]),
    );
  }, [productCategories, articles]);

  const libraryImages = useMemo(() => {
    const seen = new Set<string>();
    const list: { url: string; label: string }[] = [];
    const add = (url: string | undefined, label: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      list.push({ url, label });
    };
    for (const item of media)
      add(item.url, item.alt || item.filename || "Ảnh thư viện");
    for (const item of products) add(item.image, item.name);
    for (const item of projects) add(item.image, item.title);
    for (const item of articles) add(item.image, item.title);
    return list;
  }, [media, products, projects, articles]);

  const productsInCategory = useCallback(
    (categoryId: string) =>
      products
        .filter((item) => item.category === categoryId)
        .map((item) => item.id),
    [products],
  );

  const isCategoryTagActive = useCallback(
    (categoryId: string) => {
      const ids = productsInCategory(categoryId);
      return ids.length > 0 && ids.every((id) => selectedProducts.includes(id));
    },
    [productsInCategory, selectedProducts],
  );

  const toggleCategoryTag = (categoryId: string) => {
    const ids = productsInCategory(categoryId);
    if (!ids.length) return;
    setSelectedProducts((current) => {
      const active = ids.every((id) => current.includes(id));
      if (active) return current.filter((id) => !ids.includes(id));
      return Array.from(new Set([...current, ...ids])).slice(0, 20);
    });
  };

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!isEditing && !slugEdited) {
      setSlug(toVietnameseSlug(nextTitle));
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setSections((current) => {
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const submitContent = useCallback(async () => {
    if (busy || uploading) return;
    setError("");

    const normalizedTitle = title.trim();
    const normalizedSlug = (
      isEditing ? slug : slug.trim() || toVietnameseSlug(normalizedTitle)
    ).trim();
    const normalizedSummary = summary.trim();

    if (normalizedTitle.length < 3) {
      setMode("edit");
      setError("Vui lòng nhập tiêu đề tối thiểu 3 ký tự.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      setMode("edit");
      setError(
        "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (ví dụ: chon-cua-nhom-xingfa).",
      );
      return;
    }
    if (!normalizedSummary) {
      setMode("edit");
      setError(
        post
          ? "Vui lòng nhập đoạn mở đầu bài viết."
          : "Vui lòng nhập mô tả công trình.",
      );
      return;
    }
    if (post) {
      const emptyIndex = sections.findIndex(
        (section) => !section.title.trim() || !section.text.trim(),
      );
      if (emptyIndex >= 0) {
        setMode("edit");
        setError(
          `Phần ${emptyIndex + 1} chưa đủ tiêu đề hoặc nội dung. Vui lòng điền đầy đủ hoặc bỏ phần trống.`,
        );
        return;
      }
    }

    setBusy(true);
    const common = {
      slug: normalizedSlug,
      title: normalizedTitle,
      category: category.trim(),
      image,
      status,
    };
    const data = post
      ? {
          ...common,
          intro: normalizedSummary,
          time: effectiveTime.trim() || reading.label,
          sections: sections.map((section) => ({
            title: section.title.trim(),
            text: section.text.trim(),
          })),
        }
      : {
          ...common,
          type: projectType.trim(),
          description: normalizedSummary,
          images: [image],
          products: selectedProducts,
        };
    const parsed =
      kind === "posts"
        ? postSchema.safeParse(data)
        : projectSchema.safeParse(data);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      setBusy(false);
      return;
    }
    const result = await saveContent(kind, parsed.data);
    if (result.ok) onClose();
    else {
      setError(result.error);
      setBusy(false);
    }
  }, [
    busy,
    uploading,
    title,
    isEditing,
    slug,
    summary,
    post,
    sections,
    category,
    image,
    status,
    effectiveTime,
    reading.label,
    projectType,
    selectedProducts,
    kind,
    saveContent,
    onClose,
  ]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void submitContent();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitContent]);

  return (
    <dialog
      ref={ref}
      className="admin-dialog content-editor-dialog"
      onCancel={onClose}
      aria-label={post ? "Biên tập bài viết" : "Biên tập công trình"}
    >
      <div className="content-editor-header">
        <div className="content-editor-heading">
          <h2>{post ? "Biên tập bài viết" : "Biên tập công trình"}</h2>
          <div className="content-editor-meta">
            <span
              className={`badge ${status === "published" ? "badge-green" : "badge-gold"}`}
            >
              {status === "published" ? "Xuất bản" : "Bản nháp"}
            </span>
            {post && (
              <span className="content-editor-stats">
                {reading.totalWords} từ · {effectiveTime || reading.label}
              </span>
            )}
          </div>
        </div>
        <div className="content-editor-header-actions">
          <div
            className="content-editor-tabs"
            role="tablist"
            aria-label="Chế độ biên tập"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "edit"}
              className={mode === "edit" ? "active" : ""}
              onClick={() => setMode("edit")}
            >
              <Icon name="edit" size={15} />
              Soạn thảo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "preview"}
              className={mode === "preview" ? "active" : ""}
              onClick={() => setMode("preview")}
            >
              <Icon name="eye" size={15} />
              Xem trước
            </button>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
          >
            <Icon name="close" />
          </button>
        </div>
      </div>

      <form
        ref={formRef}
        className="content-editor-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submitContent();
        }}
      >
        <div className="content-editor-body">
          {mode === "preview" ? (
            <article className="content-preview">
              <div className="content-preview-cover">
                <img src={image} alt={title || "Ảnh đại diện"} />
              </div>
              <div className="content-preview-meta">
                <span>{post ? category || "Cẩm nang" : projectType}</span>
                {post && <span>{effectiveTime || reading.label}</span>}
              </div>
              <h1>{title || "Chưa có tiêu đề"}</h1>
              <p className="content-preview-intro">
                {summary || "Chưa có đoạn mở đầu."}
              </p>
              {post ? (
                <div className="content-preview-sections">
                  {sections.map((section, index) => (
                    <section key={index}>
                      <h3>{section.title || `Phần ${index + 1}`}</h3>
                      {(section.text || "Chưa có nội dung.")
                        .split(/\n+/)
                        .map((paragraph, pIndex) => (
                          <p key={pIndex}>{paragraph}</p>
                        ))}
                    </section>
                  ))}
                </div>
              ) : (
                selectedProducts.length > 0 && (
                  <div className="content-preview-related">
                    <h3>Hạng mục nhôm kính liên quan</h3>
                    <ul>
                      {products
                        .filter((item) => selectedProducts.includes(item.id))
                        .map((item) => (
                          <li key={item.id}>{item.name}</li>
                        ))}
                    </ul>
                  </div>
                )
              )}
            </article>
          ) : (
            <div className="content-editor-grid">
              <div className="content-editor-main">
                <div className="content-card">
                  <label className="content-field">
                    <span className="content-field-head">
                      <strong>Tiêu đề</strong>
                      <small>{title.length}/180</small>
                    </span>
                    <input
                      name="title"
                      required
                      maxLength={180}
                      className="content-title-input"
                      placeholder={
                        post
                          ? "Ví dụ: Kinh nghiệm chọn cửa nhôm Xingfa cho nhà phố"
                          : "Ví dụ: Thi công cửa nhôm kính mặt tiền nhà phố Bình Tân"
                      }
                      value={title}
                      onChange={(event) =>
                        handleTitleChange(event.target.value)
                      }
                    />
                  </label>

                  <label className="content-field">
                    <span className="content-field-head">
                      <strong>
                        {post ? "Mở đầu bài viết" : "Mô tả công trình"}
                      </strong>
                      <small>
                        {summary.length}/{post ? 1000 : 3000}
                      </small>
                    </span>
                    <textarea
                      name="summary"
                      required
                      rows={3}
                      maxLength={post ? 1000 : 3000}
                      placeholder={
                        post
                          ? "Tóm tắt ngắn gọn nội dung chính để người đọc nắm nhanh bài viết..."
                          : "Mô tả ngắn về không gian, giải pháp nhôm kính và điểm nổi bật của công trình..."
                      }
                      value={summary}
                      onChange={(event) => setSummary(event.target.value)}
                    />
                  </label>
                </div>

                {post ? (
                  <div className="content-sections-wrap">
                    <div className="content-sections-bar">
                      <div>
                        <h3>Nội dung chi tiết ({sections.length} phần)</h3>
                        <p>
                          Chia bài viết thành từng mục rõ ràng để khách dễ đọc
                          trên cả máy tính và điện thoại.
                        </p>
                      </div>
                      <div className="content-sections-bar-actions">
                        {!isEditing &&
                          sections.length === 1 &&
                          !sections[0].title &&
                          !sections[0].text && (
                            <button
                              type="button"
                              className="button button-outline content-small-btn"
                              onClick={() =>
                                setSections(
                                  ARTICLE_OUTLINE_TEMPLATE.map((item) => ({
                                    ...item,
                                  })),
                                )
                              }
                            >
                              <Icon name="file" size={15} />
                              Gợi ý dàn ý 3 phần
                            </button>
                          )}
                        <button
                          type="button"
                          className="button button-outline content-small-btn"
                          onClick={() =>
                            setSections((current) => [
                              ...current,
                              { title: "", text: "" },
                            ])
                          }
                          disabled={sections.length >= 30}
                        >
                          <Icon name="plus" size={15} />
                          Thêm phần
                        </button>
                      </div>
                    </div>

                    {sections.map((section, index) => (
                      <div className="content-section-card" key={index}>
                        <div className="content-section-head">
                          <span className="content-section-badge">
                            Phần {index + 1}
                          </span>
                          <div className="content-section-actions">
                            <button
                              type="button"
                              className="content-mini-btn"
                              title="Chuyển lên"
                              disabled={index === 0}
                              onClick={() => moveSection(index, -1)}
                            >
                              ↑ Lên
                            </button>
                            <button
                              type="button"
                              className="content-mini-btn"
                              title="Chuyển xuống"
                              disabled={index === sections.length - 1}
                              onClick={() => moveSection(index, 1)}
                            >
                              ↓ Xuống
                            </button>
                            {sections.length > 1 && (
                              <button
                                type="button"
                                className="content-mini-btn danger"
                                title="Xóa phần này"
                                onClick={() =>
                                  setSections((current) =>
                                    current.filter((_, i) => i !== index),
                                  )
                                }
                              >
                                <Icon name="trash" size={14} />
                                Xóa
                              </button>
                            )}
                          </div>
                        </div>

                        <label className="content-field">
                          <span className="content-field-head">
                            <strong>Tiêu đề phần</strong>
                          </span>
                          <input
                            required
                            maxLength={180}
                            placeholder={`Ví dụ: ${index + 1}. Tiêu chí chọn hệ nhôm và độ dày kính`}
                            value={section.title}
                            onChange={(event) =>
                              setSections((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? { ...item, title: event.target.value }
                                    : item,
                                ),
                              )
                            }
                          />
                        </label>

                        <label className="content-field">
                          <span className="content-field-head">
                            <strong>Nội dung</strong>
                            <small>{countWords(section.text)} từ</small>
                          </span>
                          <textarea
                            required
                            rows={5}
                            maxLength={10000}
                            placeholder="Nhập nội dung chi tiết cho phần này..."
                            value={section.text}
                            onChange={(event) =>
                              setSections((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? { ...item, text: event.target.value }
                                    : item,
                                ),
                              )
                            }
                          />
                        </label>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="button button-outline content-add-section-btn"
                      onClick={() =>
                        setSections((current) => [
                          ...current,
                          { title: "", text: "" },
                        ])
                      }
                      disabled={sections.length >= 30}
                    >
                      <Icon name="plus" size={16} />
                      Thêm phần nội dung mới
                    </button>
                  </div>
                ) : (
                  <div className="content-card">
                    <div className="content-field-head">
                      <strong>
                        Tag sản phẩm áp dụng ({selectedProducts.length} sản phẩm
                        được gợi ý)
                      </strong>
                      {selectedProducts.length > 0 && (
                        <button
                          type="button"
                          className="content-inline-reset"
                          onClick={() => setSelectedProducts([])}
                        >
                          Bỏ chọn hết
                        </button>
                      )}
                    </div>
                    <p className="content-sidebar-hint">
                      Chọn nhóm sản phẩm có trong công trình để website tự động
                      gợi ý các mẫu thuộc nhóm đó.
                    </p>
                    <div className="content-tag-picker">
                      {productCategories.map((item) => {
                        const ids = productsInCategory(item.id);
                        const active = isCategoryTagActive(item.id);
                        const partial =
                          !active &&
                          ids.some((id) => selectedProducts.includes(id));
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`content-tag-pill${active ? " active" : partial ? " partial" : ""}`}
                            onClick={() => toggleCategoryTag(item.id)}
                          >
                            <Icon name={item.icon} size={17} />
                            <span>{item.name}</span>
                            <small>{ids.length}</small>
                          </button>
                        );
                      })}
                    </div>
                    <details className="content-product-details">
                      <summary>
                        Tùy chỉnh từng sản phẩm lẻ ({selectedProducts.length}{" "}
                        mẫu đang chọn)
                      </summary>
                      <div className="content-product-grid">
                        {products.map((product) => {
                          const checked = selectedProducts.includes(product.id);
                          return (
                            <label
                              key={product.id}
                              className={`content-product-option${checked ? " checked" : ""}`}
                            >
                              <input
                                type="checkbox"
                                name="products"
                                value={product.id}
                                checked={checked}
                                onChange={(event) =>
                                  setSelectedProducts((current) =>
                                    event.target.checked
                                      ? [...current, product.id].slice(0, 20)
                                      : current.filter(
                                          (id) => id !== product.id,
                                        ),
                                  )
                                }
                              />
                              <img src={product.image} alt="" />
                              <span>{product.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </details>
                  </div>
                )}
              </div>

              <aside className="content-editor-sidebar">
                <div className="content-card">
                  <span className="content-sidebar-title">Trạng thái</span>
                  <div className="content-status-toggle" role="group">
                    <button
                      type="button"
                      className={status === "draft" ? "active" : ""}
                      onClick={() => setStatus("draft")}
                    >
                      Bản nháp
                    </button>
                    <button
                      type="button"
                      className={
                        status === "published" ? "active published" : ""
                      }
                      onClick={() => setStatus("published")}
                    >
                      Xuất bản
                    </button>
                  </div>
                  <p className="content-sidebar-hint">
                    {status === "published"
                      ? "Nội dung sẽ hiển thị công khai trên website ngay sau khi lưu."
                      : "Bản nháp chỉ hiển thị trong trang quản trị để bạn hoàn thiện dần."}
                  </p>
                </div>

                <div className="content-card">
                  <span className="content-sidebar-title">Ảnh đại diện</span>
                  <div className="content-cover-preview">
                    <img src={image} alt="Ảnh đại diện nội dung" />
                  </div>
                  <div className="content-cover-actions">
                    <label className="button button-outline content-small-btn">
                      <Icon name="upload" size={16} />
                      {uploading ? "Đang tải ảnh..." : "Tải ảnh mới"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploading}
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          if (!file) return;
                          setUploading(true);
                          setError("");
                          const result = await uploadImage(
                            file,
                            title || file.name,
                          );
                          if (result.ok) {
                            setImage(result.url);
                            setShowLibrary(false);
                          } else setError(result.error);
                          setUploading(false);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="button button-outline content-small-btn"
                      onClick={() => setShowLibrary((value) => !value)}
                    >
                      <Icon name="image" size={16} />
                      {showLibrary ? "Ẩn thư viện" : "Chọn ảnh có sẵn"}
                    </button>
                  </div>
                  {showLibrary && (
                    <div className="content-library-grid">
                      {libraryImages.map((item) => (
                        <button
                          key={item.url}
                          type="button"
                          className={`content-library-thumb${image === item.url ? " selected" : ""}`}
                          title={item.label}
                          onClick={() => {
                            setImage(item.url);
                            setShowLibrary(false);
                          }}
                        >
                          <img src={item.url} alt={item.label} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="content-card">
                  <span className="content-sidebar-title">
                    Phân loại & đường dẫn
                  </span>

                  <label className="content-field">
                    <span className="content-field-head">
                      <strong>
                        {post
                          ? "Tag sản phẩm / Nhóm nội dung"
                          : "Nhóm không gian"}
                      </strong>
                    </span>
                    {post ? (
                      <>
                        <input
                          name="category"
                          required
                          maxLength={100}
                          placeholder="Chọn tag sản phẩm bên dưới hoặc nhập nhóm..."
                          value={category}
                          onChange={(event) => setCategory(event.target.value)}
                        />
                        <div className="content-chips">
                          {postCategorySuggestions.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              className={category === preset ? "active" : ""}
                              onClick={() => setCategory(preset)}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <select
                        name="category"
                        value={category}
                        onChange={(event) => setCategory(event.target.value)}
                      >
                        <option value="house">Nhà phố</option>
                        <option value="villa">Biệt thự</option>
                        <option value="interior">Nội thất</option>
                        <option value="other">Khác</option>
                      </select>
                    )}
                  </label>

                  {post ? (
                    <label className="content-field">
                      <span className="content-field-head">
                        <strong>Thời gian đọc</strong>
                        {timeEdited && (
                          <button
                            type="button"
                            className="content-inline-reset"
                            onClick={() => {
                              setTimeEdited(false);
                              setCustomTime("");
                            }}
                          >
                            Tự tính
                          </button>
                        )}
                      </span>
                      <input
                        name="time"
                        maxLength={40}
                        value={effectiveTime}
                        onChange={(event) => {
                          setTimeEdited(true);
                          setCustomTime(event.target.value);
                        }}
                      />
                    </label>
                  ) : (
                    <label className="content-field">
                      <span className="content-field-head">
                        <strong>Loại công trình</strong>
                      </span>
                      <input
                        name="type"
                        maxLength={100}
                        required
                        placeholder="Nhà phố, Văn phòng & Showroom..."
                        value={projectType}
                        onChange={(event) => setProjectType(event.target.value)}
                      />
                      <div className="content-chips">
                        {PROJECT_TYPE_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            className={projectType === preset ? "active" : ""}
                            onClick={() => setProjectType(preset)}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </label>
                  )}

                  <label className="content-field">
                    <span className="content-field-head">
                      <strong>Đường dẫn không dấu</strong>
                      {!isEditing && slugEdited && (
                        <button
                          type="button"
                          className="content-inline-reset"
                          onClick={() => {
                            setSlugEdited(false);
                            setSlug(toVietnameseSlug(title));
                          }}
                        >
                          Tạo từ tiêu đề
                        </button>
                      )}
                    </span>
                    <input
                      name="slug"
                      required
                      maxLength={120}
                      placeholder="tu-dong-tao-tu-tieu-de"
                      value={slug}
                      readOnly={isEditing}
                      onChange={(event) => {
                        setSlugEdited(true);
                        setSlug(event.target.value);
                      }}
                    />
                    <span className="content-slug-preview">
                      /{post ? "news" : "projects"}/
                      {slug || "duong-dan-bai-viet"}
                    </span>
                  </label>
                </div>
              </aside>
            </div>
          )}
        </div>

        <div className="content-editor-footer">
          <div className="content-editor-footer-status">
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : (
              <span>
                {isEditing
                  ? "Đường dẫn cũ được giữ cố định để không hỏng liên kết."
                  : "Đường dẫn tự tạo theo tiêu đề · Nhấn Ctrl + S để lưu nhanh."}
              </span>
            )}
          </div>
          <div className="content-editor-footer-actions">
            <button
              className="button button-outline"
              type="button"
              onClick={onClose}
            >
              Hủy
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={busy || uploading}
            >
              {busy
                ? "Đang lưu..."
                : status === "published"
                  ? "Lưu & xuất bản"
                  : "Lưu bản nháp"}
              <Icon name="check" size={16} />
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
export default function ContentManager() {
  const { articles, projects, categories, user, saveCategory } = useSite();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [category, setCategory] = useState<CategoryInput | null>(null);
  const [message, setMessage] = useState("");
  return (
    <>
      {user?.role === "owner" && (
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>Danh mục sản phẩm</h2>
              <p>Tắt danh mục để ẩn toàn bộ mẫu thuộc nhóm đó khỏi website.</p>
            </div>
            <button
              className="button button-outline"
              onClick={() =>
                setCategory({
                  key: "",
                  name: "",
                  icon: "door",
                  sortOrder: categories.length,
                  isActive: true,
                })
              }
            >
              <Icon name="plus" size={16} />
              Thêm danh mục
            </button>
          </div>
          <div className="content-category-list">
            {categories
              .filter((item) => item.id !== "all")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setMessage("");
                    setCategory({
                      key: item.id,
                      name: item.name,
                      icon: item.icon,
                      sortOrder: item.sortOrder,
                      isActive: item.isActive,
                    });
                  }}
                >
                  <Icon name={item.icon} size={19} />
                  <span>{item.name}</span>
                  <span
                    className={`badge ${item.isActive ? "badge-green" : "badge-gold"}`}
                  >
                    {item.isActive ? "Đang hoạt động" : "Đã ẩn"}
                  </span>
                  <Icon name="edit" size={15} />
                </button>
              ))}
          </div>
          {category && (
            <form
              className="category-editor form-grid"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const result = await saveCategory({
                  key: String(form.get("key")),
                  name: String(form.get("name")),
                  icon: String(form.get("icon")) as CategoryInput["icon"],
                  sortOrder: Number(form.get("sortOrder")),
                  isActive: form.get("isActive") === "on",
                });
                if (result.ok) {
                  setCategory(null);
                  setMessage("Đã lưu danh mục.");
                } else setMessage(result.error);
              }}
              key={category.key}
            >
              <label>
                Mã danh mục
                <input
                  name="key"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  defaultValue={category.key}
                  readOnly={Boolean(category.key)}
                />
              </label>
              <label>
                Tên danh mục
                <input
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={category.name}
                />
              </label>
              <label>
                Biểu tượng
                <select name="icon" defaultValue={category.icon}>
                  {["door", "window", "layers", "railing", "roof", "grid"].map(
                    (icon) => (
                      <option key={icon}>{icon}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Thứ tự
                <input
                  name="sortOrder"
                  type="number"
                  min="0"
                  max="10000"
                  defaultValue={category.sortOrder}
                />
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={category.isActive}
                />
                Hiển thị danh mục
              </label>
              <div className="button-row">
                <button className="button button-primary">Lưu danh mục</button>
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => setCategory(null)}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
          {message && (
            <p className="content-status" role="status">
              {message}
            </p>
          )}
        </section>
      )}
      {(
        [
          ["posts", "Cẩm nang & bài viết", articles],
          ["projects", "Công trình & album", projects],
        ] satisfies [ContentKind, string, ContentDocument[]][]
      ).map(([kind, title, documents]) => (
        <section className="admin-panel" key={kind}>
          <div className="panel-heading">
            <div>
              <h2>{title}</h2>
              <p>Chỉ nội dung đã xuất bản hiển thị trên website.</p>
            </div>
            <button
              className="button button-outline"
              onClick={() => setEditor({ kind, document: null })}
            >
              <Icon name="plus" size={16} />
              {kind === "posts" ? "Thêm bài viết" : "Thêm công trình"}
            </button>
          </div>
          <div className="content-list">
            {documents.map((document) => (
              <div
                className="managed-content-row"
                key={"slug" in document ? document.slug : document.id}
              >
                <img src={document.image} alt="" />
                <div>
                  <span>{document.category}</span>
                  <h3>{document.title}</h3>
                  <span
                    className={`badge ${document.status === "published" ? "badge-green" : "badge-gold"}`}
                  >
                    {document.status === "published"
                      ? "Đã xuất bản"
                      : "Bản nháp"}
                  </span>
                </div>
                <button
                  className="button button-outline"
                  onClick={() => setEditor({ kind, document })}
                >
                  <Icon name="edit" size={15} />
                  Chỉnh sửa
                </button>
                {document.status === "published" && (
                  <Link
                    href={`/${kind === "posts" ? "news" : "projects"}/${"slug" in document ? document.slug : document.id}`}
                    className="icon-button"
                    aria-label={`Xem ${document.title}`}
                  >
                    <Icon name="diagonal" size={18} />
                  </Link>
                )}
              </div>
            ))}
          </div>
          {!documents.length && (
            <p className="content-status">
              Chưa có nội dung. Thêm một bản nháp để bắt đầu.
            </p>
          )}
        </section>
      ))}
      {editor && <Editor {...editor} onClose={() => setEditor(null)} />}
    </>
  );
}
