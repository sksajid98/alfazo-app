import sys
import alfazo_server

if __name__ == "__main__":
    alfazo_server.main()
else:
    sys.modules[__name__] = alfazo_server
