import { bind } from 'decko';
import { Component, h, createRef, RefObject } from 'preact';

import './mobile-input.scss';

interface Props {
    onInput: (data: string) => void;
}

interface State {
    showKeyboard: boolean;
}

export class MobileInput extends Component<Props, State> {
    private hiddenInput: RefObject<HTMLInputElement> = createRef();
    private isComposing = false;

    state: State = {
        showKeyboard: true,
    };

    componentDidMount() {
        this.focusInput();
    }

    @bind
    private focusInput() {
        setTimeout(() => {
            this.hiddenInput.current?.focus();
        }, 100);
    }

    @bind
    private handleCompositionStart() {
        this.isComposing = true;
    }

    @bind
    private handleCompositionEnd(e: CompositionEvent) {
        this.isComposing = false;
        const data = e.data;
        if (data) {
            this.props.onInput(data);
        }
        if (this.hiddenInput.current) {
            this.hiddenInput.current.value = '';
        }
    }

    @bind
    private handleInput(e: Event) {
        if (this.isComposing) return;
        const input = e.target as HTMLInputElement;
        const value = input.value;
        if (value) {
            this.props.onInput(value);
        }
        input.value = '';
    }

    @bind
    private handleKeyDown(e: KeyboardEvent) {
        if (this.isComposing) return;

        if (e.key === 'Enter') {
            e.preventDefault();
            this.props.onInput('\r');
            return;
        }

        if (e.key === 'Backspace') {
            e.preventDefault();
            this.props.onInput('\x7f');
            return;
        }
    }

    @bind
    private sendSpecialKey(key: string) {
        this.props.onInput(key);
        this.focusInput();
    }

    @bind
    private toggleKeyboard() {
        this.setState(
            prev => ({ showKeyboard: !prev.showKeyboard }),
            () => {
                if (this.state.showKeyboard) {
                    this.focusInput();
                } else {
                    this.hiddenInput.current?.blur();
                }
            }
        );
    }

    render(_props: Props, { showKeyboard }: State) {
        return (
            <div class="mobile-input-container">
                <input
                    ref={this.hiddenInput}
                    type="text"
                    class="mobile-hidden-input"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellcheck={false}
                    onCompositionStart={this.handleCompositionStart}
                    onCompositionEnd={this.handleCompositionEnd}
                    onInput={this.handleInput}
                    onKeyDown={this.handleKeyDown}
                    onBlur={this.focusInput}
                />
                <div class="mobile-keyboard-bar">
                    <button class="mobile-key" onClick={() => this.sendSpecialKey('\x1b')}>
                        ESC
                    </button>
                    <button class="mobile-key" onClick={() => this.sendSpecialKey('\t')}>
                        TAB
                    </button>
                    <button class="mobile-key" onClick={() => this.sendSpecialKey('\x03')}>
                        ^C
                    </button>
                    <button class="mobile-key" onClick={() => this.sendSpecialKey('\x04')}>
                        ^D
                    </button>
                    <button class="mobile-key" onClick={() => this.sendSpecialKey('\x1a')}>
                        ^Z
                    </button>
                    <div class="mobile-key-spacer" />
                    <button class="mobile-key mobile-key-arrow" onClick={() => this.sendSpecialKey('\x1b[A')}>
                        ↑
                    </button>
                    <button class="mobile-key mobile-key-arrow" onClick={() => this.sendSpecialKey('\x1b[B')}>
                        ↓
                    </button>
                    <button class="mobile-key mobile-key-arrow" onClick={() => this.sendSpecialKey('\x1b[D')}>
                        ←
                    </button>
                    <button class="mobile-key mobile-key-arrow" onClick={() => this.sendSpecialKey('\x1b[C')}>
                        →
                    </button>
                    <button
                        class={`mobile-key mobile-key-toggle ${showKeyboard ? 'active' : ''}`}
                        onClick={this.toggleKeyboard}
                    >
                        ⌨
                    </button>
                </div>
            </div>
        );
    }
}
