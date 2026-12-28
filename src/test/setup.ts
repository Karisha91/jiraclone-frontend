import '@testing-library/jest-dom'
import { server } from './server'

beforeAll(() => server.listen())
afterEach(() => {
    server.resetHandlers()
    localStorage.clear()
})
afterAll(() => server.close())

// jsdom has the dialog element, but not its functions
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
}
