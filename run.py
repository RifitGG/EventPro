import subprocess
import sys
import os

def run_servers():
    client = subprocess.Popen([sys.executable, 'client_app.py'])
    admin = subprocess.Popen([sys.executable, 'admin_app.py'])
    
    try:
        client.wait()
        admin.wait()
    except KeyboardInterrupt:
        client.terminate()
        admin.terminate()

if __name__ == '__main__':
    run_servers()
