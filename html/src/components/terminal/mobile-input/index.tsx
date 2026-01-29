import { bind } from 'decko';
import { Component, h, createRef, RefObject } from 'preact';

import './mobile-input.scss';

interface Props {
    onInput: (data: string) => void;
}

interface State {
    showKeyboard: boolean;
    inputMode: 'direct' | 'line';
    inputValue: string;
}

export class MobileInput extends Component<Props, State> {
    private hiddenInput: RefObject<HTMLInputElement> = createRef();
    private visibleInput: RefObject<HTMLInputElement> = createRef();
    private isComposing = false;

    state: State = {
        showKeyboard: true,
        inputMode: 'direct',
        inputValue: '',
    };

    componentDidMount() {
        this.focusInput();
    }

    @bind
    public focusInput() {
        if (!this.state.showKeyboard) return;

        if (this.state.inputMode === 'direct') {
            this.hiddenInput.current?.focus();
        } else {
            this.visibleInput.current?.focus();
        }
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
    private handleLineInput(e: Event) {
        const input = e.target as HTMLInputElement;
        this.setState({ inputValue: input.value });
    }

    @bind
    private handleLineKeyDown(e: KeyboardEvent) {
        if (this.isComposing) return;

        if (e.key === 'Enter') {
            e.preventDefault();
            this.props.onInput(this.state.inputValue + '\r');
            this.setState({ inputValue: '' });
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
        const nextShowKeyboard = !this.state.showKeyboard;
        if (nextShowKeyboard) {
            this.focusInput();
        } else {
            this.hiddenInput.current?.blur();
            this.visibleInput.current?.blur();
        }
        this.setState({ showKeyboard: nextShowKeyboard });
    }

    @bind
    private toggleInputMode() {
        const nextMode = this.state.inputMode === 'direct' ? 'line' : 'direct';
        this.setState(
            {
                inputMode: nextMode,
                inputValue: '',
            },
            () => {
                if (this.state.showKeyboard) {
                    this.focusInput();
                }
            }
        );
    }

    render(_props: Props, { showKeyboard, inputMode, inputValue }: State) {
        return (
            <div class={`mobile-input-container ${inputMode === 'line' ? 'mode-line' : ''}`}>
                {inputMode === 'direct' ? (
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
                    />
                ) : (
                    <div class="mobile-line-input-wrapper">
                        <span class="mobile-line-prompt">$</span>
                        <input
                            ref={this.visibleInput}
                            type="text"
                            class="mobile-visible-input"
                            value={inputValue}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellcheck={false}
                            placeholder="Type command..."
                            onCompositionStart={this.handleCompositionStart}
                            onCompositionEnd={() => {
                                this.isComposing = false;
                                // In line mode, we don't send immediately on composition end
                                // just update the value via onInput
                            }}
                            onInput={this.handleLineInput}
                            onKeyDown={this.handleLineKeyDown}
                        />
                        <button
                            class="mobile-line-send"
                            onClick={() => {
                                this.props.onInput(inputValue + '\r');
                                this.setState({ inputValue: '' });
                                this.visibleInput.current?.focus();
                            }}
                        >
                            ↵
                        </button>
                    </div>
                )}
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
                    <button class="mobile-key mobile-key-mode" onClick={this.toggleInputMode}>
                        {inputMode === 'direct' ? 'Line' : 'Direct'}
                    </button>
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
