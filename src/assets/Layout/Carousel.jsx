import Carousel from 'react-bootstrap/Carousel';
import '../../App.css';

function NoTransitionExample({ images = [] }) {
  if (!Array.isArray(images) || images.length === 0) {
    return null;
  }

  return (
    <div className="full-width-carousel">
      <Carousel slide={true}>
        {images.map((item, index) => (
          <Carousel.Item key={item.id || index} className="edu-carousel-item">
            <img
              className="d-block w-100 edu-carousel-img"
              src={item.url}
              alt={item.alt || item.title || 'Eduwisata Belik Ayu'}
              onError={(e) => {
                if (item.fallbackUrl && e.currentTarget.src !== item.fallbackUrl) {
                  e.currentTarget.src = item.fallbackUrl;
                }
              }}
            />
            <Carousel.Caption className="edu-carousel-caption">
              <p className="edu-carousel-title">{item.title || 'Eduwisata Belik Ayu'}</p>
              {item.description && <p>{item.description}</p>}
            </Carousel.Caption>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}

export default NoTransitionExample;
