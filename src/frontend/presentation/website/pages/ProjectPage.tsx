import type { Project, Product } from "@/domain/models";
import Image from "next/image";
import Link from "next/link";
import {
  Breadcrumb,
  PageHeading,
  ConsultationCTA,
} from "@/frontend/presentation/shared/Shared";
import Icon from "@/frontend/presentation/shared/Icon";
export default function ProjectPage({
  project,
  related,
}: {
  project: Project;
  related: Product[];
}) {
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Không gian ứng dụng", href: "/projects" },
          { label: project.type },
        ]}
      />
      <PageHeading
        eyebrow={project.type}
        title={project.title}
        description={project.description}
      />
      <div className="container project-detail-image">
        <Image
          src={project.image}
          alt={project.title}
          fill
          priority
          sizes="100vw"
        />
      </div>
      <section className="section container project-detail-text">
        <div>
          <span className="eyebrow">GỢI Ý CHO KHÔNG GIAN</span>
          <h2>
            Từ cảm hứng
            <br />
            đến lựa chọn của bạn
          </h2>
        </div>
        <div>
          <p>
            Hình ảnh ghi nhận từ công trình thực tế do Nhôm kính Thanh Phong thi
            công. Phương án vật liệu, kích thước và phụ kiện cho từng không gian
            được khảo sát và trao đổi trực tiếp theo hiện trạng.
          </p>
          <h3>Các hạng mục nhôm kính liên quan</h3>
          <div className="project-product-links">
            {related.map((product) => (
              <Link href={`/products/${product.id}`} key={product.id}>
                {product.name}
                <Icon name="diagonal" size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ConsultationCTA />
    </>
  );
}
