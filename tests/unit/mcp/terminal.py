"""Drive disposable Unix operator terminals independently of JSON-RPC pipes."""
import contextlib
import json
import os
import pty
import re
import select
import subprocess
import sys
import termios

node, cli, *args = sys.argv[1:]
reserved = os.open(os.devnull, os.O_RDONLY)


def refuse_default(mcp):
    master, slave = pty.openpty()
    try:
        stream = subprocess.PIPE if mcp else slave
        if mcp:
            os.dup2(slave, 3)
        result = subprocess.run(
            [node, "--disable-warning=ExperimentalWarning", cli,
             "handoff-mcp" if mcp else "handoff", "--isolated"],
            stdin=stream, stdout=stream, stderr=subprocess.PIPE,
            pass_fds=(3,) if mcp else (), timeout=5,
        )
        assert result.returncode == 1
        assert b"Project Memory unavailable" in result.stderr
        # Keep the slave open so an empty terminal is distinct from EOF.
        assert not select.select([master], [], [], 0)[0]
        if mcp:
            assert result.stdout == b""
    finally:
        os.close(master)
        os.close(slave)


@contextlib.contextmanager
def launch(key, mcp=True):
    master, slave = pty.openpty()
    attrs = termios.tcgetattr(slave)
    attrs[3] &= ~termios.ECHO
    termios.tcsetattr(slave, termios.TCSANOW, attrs)
    stream = subprocess.PIPE if mcp else slave
    if mcp:
        os.dup2(slave, 3)
    proc = subprocess.Popen(
        [node, "--disable-warning=ExperimentalWarning", cli,
         "handoff-mcp" if mcp else "handoff", "--isolated"],
        stdin=stream, stdout=stream, pass_fds=(3,) if mcp else (),
    )
    os.close(slave)
    try:
        with os.fdopen(master, "r+b", buffering=0) as tty:
            assert b"manual session" in tty.readline()
            tty.write(key.encode() + b"\n")
            yield proc, tty
            if mcp:
                proc.stdin.close()
            else:
                tty.write(b"exit\n")
            assert proc.wait(timeout=5) == 0
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()


def confirm(tty, allow=True):
    assert b"for mobile" in tty.readline()
    tty.readline()
    code = re.fullmatch(rb"Approve by typing (\d{6})", tty.readline().strip())
    assert code
    tty.write(code[1] + b"\n" if allow else b"no\n")


def rpc(pair, name, args=None, approval=None):
    proc, tty = pair
    message = dict(jsonrpc="2.0", id=1, method="tools/call",
                   params=dict(name=name, arguments=args or {}))
    proc.stdin.write(json.dumps(message).encode() + b"\n")
    proc.stdin.flush()
    if approval is not None:
        confirm(tty, approval)
    response = json.loads(proc.stdout.readline())
    if "error" in response:
        return None
    return json.loads(response["result"]["content"][0]["text"])


if args == ["--refuse-default"]:
    for mcp in (False, True):
        refuse_default(mcp)
    sys.exit(0)

keys = json.load(sys.stdin)
with launch(keys[0]) as a, launch(keys[1]) as b:
    update = dict(next="Check the new layout")
    assert rpc(a, "save", update) is None
    assert rpc(a, "resume", {"session": keys[1]}) is None
    for client in (a, b):
        assert rpc(client, "resume", approval=True) == dict(version=0, handoff=None)
    assert rpc(a, "save", update, False) is None
    assert rpc(a, "save", update) is None
    assert rpc(a, "resume", approval=True)["version"] == 0
    assert rpc(a, "save", update, True) == dict(saved=True, version=1)
    assert rpc(a, "save", update) is None
    assert rpc(b, "save", dict(next="Overwrite"), True) is None
    assert rpc(b, "save", dict(next="Overwrite", version="1")) is None
    assert rpc(b, "resume", approval=True)["handoff"]["next"] == update["next"]

with launch(keys[2], False) as (_, terminal):
    for request in [b"resume", b'save {"next":"Check contrast"}', b"resume"]:
        assert b"Enter resume" in terminal.readline()
        terminal.write(request + b"\n")
        confirm(terminal)
        result = json.loads(terminal.readline())
        if request.startswith(b"save"):
            assert result == dict(version=2, saved=True)
    assert result["handoff"]["next"] == "Check contrast"
