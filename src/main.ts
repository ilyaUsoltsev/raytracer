import './style.css'
import { render } from './raytracer'

const canvas = document.querySelector<HTMLCanvasElement>('#scene')
const context = canvas?.getContext('2d')
if (!canvas || !context) {
  throw new Error('A 2D canvas is required to render the scene.')
}

const image = context.createImageData(canvas.width, canvas.height)
render(image)
context.putImageData(image, 0, 0)
