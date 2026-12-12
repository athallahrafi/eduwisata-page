import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';

function TentangPage() {
  return (
    <div className="py-3">
      <div className="mb-4 text-center">
        <h2 className="fw-bold mb-2">Tentang Eduwisata Belik Ayu</h2>
        <p className="text-muted mb-0">
          Mengenal ruang belajar alam terbuka, konservasi mata air, dan pemberdayaan masyarakat
          desa.
        </p>
      </div>

      <Card className="shadow-sm border-0 mb-4">
        <Card.Body className="p-4 p-md-5">
          <h4 className="fw-bold text-success mb-3">Profil Kawasan</h4>
          <p className="text-muted" style={{ lineHeight: 1.8 }}>
            Eduwisata Belik Ayu merupakan destinasi wisata edukasi berbasis masyarakat yang
            memadukan kelestarian sumber mata air alami, lahan pertanian organik, serta produk
            kreatif UMKM desa. Kawasan ini dirancang sebagai wahana pembelajaran luar ruang yang
            ramah bagi pelajar, keluarga, komunitas, maupun mitra akademik.
          </p>
          <p className="text-muted mb-0" style={{ lineHeight: 1.8 }}>
            Melalui pendekatan praktik langsung, pengunjung tidak hanya menikmati suasana asri
            pedesaan, tetapi juga turut belajar menanam padi, mengenal tanaman obat keluarga,
            membuat kompos, membatik ecoprint, hingga mencicipi kuliner tradisional warga.
          </p>
        </Card.Body>
      </Card>

      <Row className="g-4 mb-4">
        <Col md={4}>
          <Card className="h-100 shadow-sm border-0 bg-light">
            <Card.Body className="p-4">
              <h5 className="fw-bold text-success mb-2">Edukasi Alam &amp; Pertanian</h5>
              <p className="small text-muted mb-0">
                Program pembelajaran ekosistem mata air, budidaya tanaman organik, dan kegiatan
                outbound edukatif untuk semua jenjang usia.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100 shadow-sm border-0 bg-light">
            <Card.Body className="p-4">
              <h5 className="fw-bold text-success mb-2">Pemberdayaan UMKM Lokal</h5>
              <p className="small text-muted mb-0">
                Mendukung kelompok ibu-ibu PKK, pengrajin bambu, dan petani lokal memasarkan produk
                herbal serta kerajinan khas desa.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100 shadow-sm border-0 bg-light">
            <Card.Body className="p-4">
              <h5 className="fw-bold text-success mb-2">Pelestarian Budaya Desa</h5>
              <p className="small text-muted mb-0">
                Menjaga kearifan lokal melalui sajian kuliner tradisional dan workshop seni ramah
                lingkungan bersama pemandu desa.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <div className="text-center d-flex flex-wrap justify-content-center gap-2">
        <Button as={Link} to="/produk" variant="success">
          Lihat Paket &amp; Produk
        </Button>
        <Button as={Link} to="/kemitraan" variant="outline-success">
          Informasi Kemitraan
        </Button>
      </div>
    </div>
  );
}

export default TentangPage;
