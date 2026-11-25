import { act, renderHook } from '@testing-library/react-native';
import { streamSuggestion } from '../src/api/StylistApi';
import { useStylist } from '../src/containers/stylist/useStylist';

jest.mock('../src/api/StylistApi', () => ({ streamSuggestion: jest.fn() }));

const streamMock = jest.mocked(streamSuggestion);

const setup = async () => {
  let finish = () => {};
  let fail = () => {};
  streamMock.mockReturnValue(
    new Promise((resolve, reject) => {
      finish = () => resolve();
      fail = () => reject(new Error('cut'));
    }),
  );
  const view = await renderHook(() => useStylist(172));
  const [, onText, signal] = streamMock.mock.calls[0]!;
  return { ...view, onText, signal, finish, fail };
};

beforeEach(() => streamMock.mockReset());

describe('useStylist', () => {
  it('builds the text up from its pieces', async () => {
    const { result, onText, finish } = await setup();
    expect(result.current.status).toBe('loading');
    await act(async () => onText('A white '));
    await act(async () => onText('shirt.'));
    expect(result.current).toMatchObject({
      status: 'streaming',
      text: 'A white shirt.',
    });
    await act(async () => finish());
    expect(result.current.status).toBe('done');
  });

  it('drops a text that was cut off', async () => {
    const { result, onText, fail } = await setup();
    await act(async () => onText('A wh'));
    await act(async () => fail());
    expect(result.current).toMatchObject({ status: 'failed', text: '' });
  });

  it('asks again on retry', async () => {
    const { result, fail } = await setup();
    await act(async () => fail());
    streamMock.mockReturnValue(new Promise(() => {}));
    await act(async () => result.current.retry());
    expect(result.current.status).toBe('loading');
    expect(streamMock).toHaveBeenCalledTimes(2);
  });

  it('stops the request when the sheet closes', async () => {
    const { signal, unmount } = await setup();
    await unmount();
    expect(signal.aborted).toBe(true);
  });
});
