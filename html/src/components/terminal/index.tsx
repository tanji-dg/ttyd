import { bind } from 'decko';
import { Component, h } from 'preact';
import { Xterm, XtermOptions } from './xterm';
import { MobileInput } from './mobile-input';
import { detectPlatform, PlatformInfo } from '../../utils/platform';

import '@xterm/xterm/css/xterm.css';
import { Modal } from '../modal';

interface Props extends XtermOptions {
    id: string;
}

interface State {
    modal: boolean;
    platform: PlatformInfo;
}

export class Terminal extends Component<Props, State> {
    private container: HTMLElement;
    private xterm: Xterm;

    constructor(props: Props) {
        super();
        this.xterm = new Xterm(props, this.showModal);
        this.state = {
            modal: false,
            platform: detectPlatform(),
        };
    }

    async componentDidMount() {
        await this.xterm.refreshToken();
        this.xterm.open(this.container, this.state.platform.isIOS);
        this.xterm.connect();
    }

    componentWillUnmount() {
        this.xterm.dispose();
    }

    render({ id }: Props, { modal, platform }: State) {
        return (
            <div id={id} class={platform.isIOS ? 'mobile-terminal' : ''} ref={c => { this.container = c as HTMLElement; }}>
                <Modal show={modal}>
                    <label class="file-label">
                        <input onChange={this.sendFile} class="file-input" type="file" multiple />
                        <span class="file-cta">Choose files…</span>
                    </label>
                </Modal>
                {platform.isIOS && <MobileInput onInput={this.handleMobileInput} />}
            </div>
        );
    }

    @bind
    showModal() {
        this.setState({ modal: true });
    }

    @bind
    sendFile(event: Event) {
        this.setState({ modal: false });
        const files = (event.target as HTMLInputElement).files;
        if (files) this.xterm.sendFile(files);
    }

    @bind
    handleMobileInput(data: string) {
        this.xterm.sendData(data);
    }
}
