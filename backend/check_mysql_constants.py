try:
    import MySQLdb.constants as const
    print('OK', hasattr(const, 'COMMAND'))
    if hasattr(const, 'COMMAND'):
        members = [m for m in dir(const.COMMAND) if not m.startswith('_')]
        print('COMMAND members sample:', members[:50])
except Exception as e:
    print('ERROR', type(e).__name__, str(e))
