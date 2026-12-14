import { fireEvent, render, screen, within } from '@testing-library/react';
import PropertyImageGallery from './PropertyImageGallery';

const photos = ['/first.jpg', '/second.jpg', '/third.jpg'];

test('hides failed thumbnails and keeps the selected photo and count in sync', () => {
  render(<PropertyImageGallery images={JSON.stringify(photos)} />);
  fireEvent.click(screen.getByRole('button', { name: 'Show property view 3' }));

  const firstThumbnail = screen.getByRole('button', { name: 'Show property view 1' });
  fireEvent.error(within(firstThumbnail).getByRole('presentation'));

  expect(firstThumbnail).not.toBeInTheDocument();
  expect(screen.getByAltText('Property view 2')).toHaveAttribute('src', '/third.jpg');
  expect(screen.getByText('2 of 2')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Next property image' }));
  expect(screen.getByAltText('Property view 1')).toHaveAttribute('src', '/second.jpg');
});

test('skips failed main images and shows the empty state when all images fail', () => {
  render(<PropertyImageGallery images={photos.slice(0, 2)} />);

  fireEvent.error(screen.getByAltText('Property view 1'));
  expect(screen.getByAltText('Property view 1')).toHaveAttribute('src', '/second.jpg');
  expect(screen.queryByRole('button', { name: 'Next property image' })).not.toBeInTheDocument();

  fireEvent.error(screen.getByAltText('Property view 1'));
  expect(screen.getByText('No images available')).toBeInTheDocument();
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('removes photos that fail in the lightbox and continues with a working photo', () => {
  render(<PropertyImageGallery images={photos} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open enlarged property image' }));
  fireEvent.error(screen.getByAltText('Enlarged property view 1'));

  expect(screen.getByAltText('Enlarged property view 1')).toHaveAttribute('src', '/second.jpg');
  expect(screen.getByAltText('Property view 1')).toHaveAttribute('src', '/second.jpg');
  expect(screen.getByText('1 of 2')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Next enlarged property image' }));
  expect(screen.getByAltText('Enlarged property view 2')).toHaveAttribute('src', '/third.jpg');
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
