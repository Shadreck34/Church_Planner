"""Shim module that re-exports pymysql.constants and its common submodules.
This ensures packages that do `from MySQLdb.constants import COMMAND` work when
using PyMySQL as the DB driver.
"""
from importlib import import_module

try:
    # Base constants module from pymysql
    _pconst = import_module('pymysql.constants')
except Exception:
    # Fallback: create a dummy namespace
    class _Empty: pass
    _pconst = _Empty()

# Re-export commonly used submodules
for sub in ('COMMAND', 'CLIENT', 'FIELD_TYPE', 'FLAG', 'CR', 'ER', 'SERVER_STATUS'):
    try:
        mod = import_module(f'pymysql.constants.{sub}')
        globals()[sub] = mod
        # also attach to base constants object if possible
        try:
            setattr(_pconst, sub, mod)
        except Exception:
            pass
    except Exception:
        # ignore missing submodule
        pass

# Make the pymysql.constants module available as attributes of this module
for k in dir(_pconst):
    if not k.startswith('_') and k not in globals():
        try:
            globals()[k] = getattr(_pconst, k)
        except Exception:
            pass

__all__ = [name for name in globals() if not name.startswith('_')]
