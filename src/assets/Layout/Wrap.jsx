import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link, NavLink } from 'react-router-dom';
import { useSiteTexts } from '../../context/useSiteTexts.js';

function Wrap({ children, name }) {
  const { footer } = useSiteTexts();

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        collapseOnSelect
        expand="lg"
        fixed="top"
        data-bs-theme="dark"
        className="py-3 edu-navbar"
      >
        <Container>
          <Navbar.Brand as={Link} to="/" className="edu-navbar-brand">
            {name}
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse id="main-navbar">
            <Nav className="ms-auto gap-lg-2">
              <Nav.Link as={NavLink} to="/" end>
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/produk">
                Produk
              </Nav.Link>
              <Nav.Link as={NavLink} to="/artikel">
                Artikel
              </Nav.Link>
              <Nav.Link as={NavLink} to="/tentang">
                Tentang
              </Nav.Link>
              <Nav.Link as={NavLink} to="/alamat">
                Alamat
              </Nav.Link>
              <Nav.Link as={NavLink} to="/kemitraan">
                Kemitraan
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main className="flex-grow-1" style={{ paddingTop: '92px' }}>
        <Container>
          <Row className="justify-content-center">
            <Col xs={12}>{children}</Col>
          </Row>
        </Container>
      </main>

      <footer className="edu-footer mt-5 py-5">
        <Container>
          <Row className="g-4">
            <Col md={4}>
              <h2 className="edu-footer-title">{name}</h2>
              <p className="mb-0">{footer.tagline}</p>
            </Col>
            <Col md={4}>
              <h2 className="edu-footer-title">Navigasi</h2>
              <ul className="list-unstyled mb-0 d-flex flex-wrap gap-3">
                <li>
                  <Link to="/produk" className="edu-footer-link">
                    Produk
                  </Link>
                </li>
                <li>
                  <Link to="/artikel" className="edu-footer-link">
                    Artikel
                  </Link>
                </li>
                <li>
                  <Link to="/tentang" className="edu-footer-link">
                    Tentang
                  </Link>
                </li>
                <li>
                  <Link to="/alamat" className="edu-footer-link">
                    Alamat
                  </Link>
                </li>
                <li>
                  <Link to="/kemitraan" className="edu-footer-link">
                    Kemitraan
                  </Link>
                </li>
              </ul>
            </Col>
            <Col md={4}>
              <h2 className="edu-footer-title">Kontak &amp; Lokasi</h2>
              <p className="mb-2">{footer.contactInfo}</p>
              <p className="edu-footer-copyright mb-0">
                &copy; {new Date().getFullYear()} {name}
              </p>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
}

export default Wrap;
