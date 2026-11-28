import { fireEvent, render, screen } from '@testing-library/react';
import PaymentMethod from './PaymentMethod';

const canvasContext = {
    beginPath: jest.fn(),
    clearRect: jest.fn(),
    lineTo: jest.fn(),
    moveTo: jest.fn(),
    setTransform: jest.fn(),
    stroke: jest.fn(),
};

beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 });
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(canvasContext);
    jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,cat');
    jest.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 400,
        height: 150,
        right: 400,
        bottom: 150,
        x: 0,
        y: 0,
        toJSON: jest.fn(),
    });
});

afterEach(() => {
    jest.restoreAllMocks();
});

const firePointerEvent = (element, type, { pointerId = 1, clientX = 0, clientY = 0 } = {}) => {
    const event = new Event(type, { bubbles: true });
    Object.defineProperties(event, {
        pointerId: { value: pointerId },
        clientX: { value: clientX },
        clientY: { value: clientY },
    });
    fireEvent(element, event);
};

const fireTouchEvent = (element, type, { clientX = 0, clientY = 0 } = {}) => {
    const touch = { clientX, clientY };
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperties(event, {
        touches: { value: type === 'touchend' ? [] : [touch] },
        changedTouches: { value: [touch] },
    });
    fireEvent(element, event);
};

test('rejects credit cards and accepts any doodle as payment', () => {
    const onConfirm = jest.fn();
    render(
        <PaymentMethod
            theme="dark"
            onBackClick={jest.fn()}
            onConfirm={onConfirm}
        />
    );

    fireEvent.click(screen.getByRole('button', { name: /credit card/i }));
    expect(screen.getByRole('status')).toHaveTextContent("Unfortunately, we don't accept those.");
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /doodle me anything/i }));
    const submitButton = screen.getByRole('button', { name: /submit doodle payment/i });
    expect(submitButton).toBeDisabled();

    const whiteboard = screen.getByLabelText(/doodle payment canvas/i);
    firePointerEvent(whiteboard, 'pointerdown', { pointerId: 1, clientX: 20, clientY: 20 });
    firePointerEvent(whiteboard, 'pointermove', { pointerId: 1, clientX: 60, clientY: 50 });
    firePointerEvent(whiteboard, 'pointerup', { pointerId: 1 });
    expect(submitButton).toBeEnabled();
    expect(canvasContext.moveTo).toHaveBeenCalledWith(40, 40);
    expect(canvasContext.lineTo).toHaveBeenCalledWith(120, 100);

    fireEvent.click(submitButton);
    expect(onConfirm).toHaveBeenCalledWith('Doodle me anything', 'data:image/png;base64,cat');

    fireEvent.click(screen.getByRole('button', { name: /clear drawing/i }));
    expect(whiteboard.width).toBe(1600);
    expect(whiteboard.height).toBe(600);
    expect(canvasContext.setTransform).toHaveBeenLastCalledWith(2, 0, 0, 2, 0, 0);
    expect(submitButton).toBeDisabled();

    firePointerEvent(whiteboard, 'pointerdown', { pointerId: 2, clientX: 10, clientY: 10 });
    expect(submitButton).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /clear drawing/i }));
    fireTouchEvent(whiteboard, 'touchstart', { clientX: 20, clientY: 20 });
    fireTouchEvent(whiteboard, 'touchmove', { clientX: 60, clientY: 50 });
    fireTouchEvent(whiteboard, 'touchend', { clientX: 60, clientY: 50 });
    expect(canvasContext.moveTo).toHaveBeenLastCalledWith(40, 40);
    expect(canvasContext.lineTo).toHaveBeenLastCalledWith(120, 100);
    expect(submitButton).toBeEnabled();
});

test('plays the clown horn on each nose press and requires a bonk to submit payment', () => {
    const onConfirm = jest.fn();
    const play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    render(
        <PaymentMethod
            theme="dark"
            onBackClick={jest.fn()}
            onConfirm={onConfirm}
        />
    );

    fireEvent.click(screen.getByRole('button', { name: /bonk the clown/i }));
    const submitButton = screen.getByRole('button', { name: /submit clown payment/i });
    expect(submitButton).toBeDisabled();

    const noseButton = screen.getByRole('button', { name: /bonk the clown nose to honk/i });
    fireEvent.click(noseButton);
    fireEvent.click(noseButton);
    expect(play).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('status')).toHaveTextContent('Bonks: 2');
    expect(submitButton).toBeEnabled();

    fireEvent.click(submitButton);
    expect(onConfirm).toHaveBeenCalledWith('🤡 Bonk the Clown');
});
